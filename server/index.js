import 'dotenv/config';
import express from 'express';
import { randomBytes, createHash, scryptSync, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { databaseConfigured, pool, rows } from './db.js';
import { demoVenues, demoAvailability, demoBookingRequests, addDemoBookingRequest } from './mock-data.js';

const app = express();
const port = process.env.PORT === undefined ? 3000 : Number(process.env.PORT);
const isProduction = process.env.NODE_ENV === 'production';
const demoSessions = new Map();
const demoOwners = new Map();
const eventTypes = new Set(['Wedding', 'Birthday', 'Private dinner', 'Corporate event', 'Other']);
const requestStatuses = new Set(['new', 'reviewing', 'accepted', 'declined']);
const root = path.dirname(fileURLToPath(import.meta.url));

if (isProduction && !databaseConfigured) {
  throw new Error('Production requires DB_HOST, DB_PORT, DB_NAME, DB_USER, and DB_PASSWORD. This app does not use DATABASE_URL.');
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port number.');
}

app.disable('x-powered-by');
app.use(express.json({ limit: '40kb' }));

function cookieOptions() {
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 14}${isProduction ? '; Secure' : ''}`;
}

function parseCookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map((cookie) => cookie.trim()).filter(Boolean).map((cookie) => {
    const divider = cookie.indexOf('=');
    return [decodeURIComponent(cookie.slice(0, divider)), decodeURIComponent(cookie.slice(divider + 1))];
  }));
}

function tokenHash(token) {
  return createHash('sha256').update(token).digest('hex');
}

function safeCompare(left, right) {
  const a = Buffer.from(left || '');
  const b = Buffer.from(right || '');
  return a.length === b.length && timingSafeEqual(a, b);
}

async function createSession(res, ownerId, venue, email = '') {
  const token = randomBytes(32).toString('hex');
  if (databaseConfigured) {
    const hash = tokenHash(token);
    await rows('INSERT INTO owner_sessions (token_hash, owner_id, expires_at) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 14 DAY))', [hash, ownerId]);
  } else {
    demoSessions.set(token, { ownerId, email, venue });
  }
  res.setHeader('Set-Cookie', `gather_session=${encodeURIComponent(token)}; ${cookieOptions()}`);
}

async function getOwner(req) {
  const token = parseCookies(req).gather_session;
  if (!token) return null;
  if (!databaseConfigured) return demoSessions.get(token) || null;
  const sessions = await rows(
    `SELECT o.id AS ownerId, o.email, v.id AS venueId, v.name AS venueName, v.slug AS venueSlug,
            v.name, v.city, v.region, v.venue_type AS venueType, v.capacity,
            v.starting_price AS startingPrice, v.description, v.image_url AS imageUrl
     FROM owner_sessions s JOIN venue_owners o ON o.id=s.owner_id JOIN venues v ON v.id=o.venue_id
     WHERE s.token_hash=? AND s.expires_at > UTC_TIMESTAMP() LIMIT 1`,
    [tokenHash(token)],
  );
  return sessions[0] || null;
}

function ownerPayload(owner) {
  return {
    email: owner.email,
    venueName: owner.venueName || owner.name || owner.venue?.name,
    venueSlug: owner.venueSlug || owner.slug || owner.venue?.slug,
    venue: {
      name: owner.name || owner.venue?.name || owner.venueName,
      slug: owner.slug || owner.venue?.slug || owner.venueSlug,
      city: owner.city || owner.venue?.city || '',
      region: owner.region || owner.venue?.region || '',
      venueType: owner.venueType || owner.venue?.venueType || '',
      capacity: owner.capacity || owner.venue?.capacity || 0,
      startingPrice: owner.startingPrice || owner.venue?.startingPrice || 0,
      description: owner.description || owner.venue?.description || '',
      imageUrl: owner.imageUrl || owner.venue?.imageUrl || '',
    },
  };
}

function validEmail(email) {
  return email.length <= 190 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  return { salt, hash: scryptSync(password, salt, 64).toString('hex') };
}

function validateVenueRegistration(body) {
  const email = String(body?.email || '').trim().toLowerCase();
  const password = String(body?.password || '');
  const name = String(body?.venueName || '').trim();
  const city = String(body?.city || '').trim();
  const region = String(body?.region || '').trim();
  const venueType = String(body?.venueType || '').trim();
  const capacity = Number(body?.capacity);
  const startingPrice = Number(body?.startingPrice);
  const description = String(body?.description || '').trim();
  if (!validEmail(email)) return { error: 'Enter a valid email address.' };
  if (password.length < 10 || password.length > 128) return { error: 'Use a password between 10 and 128 characters.' };
  if (name.length < 3 || name.length > 180 || city.length < 2 || city.length > 120 || region.length < 2 || region.length > 120) {
    return { error: 'Enter a venue name, city, and state or region.' };
  }
  if (!venueType || venueType.length > 100 || !Number.isInteger(capacity) || capacity < 1 || capacity > 9999 || !Number.isInteger(startingPrice) || startingPrice < 1 || startingPrice > 2000000) {
    return { error: 'Check the venue type, guest capacity, and starting price.' };
  }
  if (description.length < 20 || description.length > 2000) return { error: 'Add a short description between 20 and 2,000 characters.' };
  return { values: { email, password, name, city, region, venueType, capacity, startingPrice, description } };
}

function slugFor(name) {
  const base = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 85) || 'venue';
  return `${base}-${randomBytes(3).toString('hex')}`;
}

async function requireOwner(req, res, next) {
  try {
    req.owner = await getOwner(req);
    if (!req.owner) return res.status(401).json({ error: 'Please sign in to manage venue availability.' });
    next();
  } catch (error) {
    next(error);
  }
}

async function allVenues() {
  if (!databaseConfigured) return demoVenues;
  return rows('SELECT id, slug, name, city, region, venue_type AS venueType, capacity, starting_price AS startingPrice, description, image_url AS imageUrl, is_sample AS isSample FROM venues ORDER BY name');
}

async function availabilityFor(venueIds, from, to) {
  if (!venueIds.length) return [];
  if (!databaseConfigured) {
    return venueIds.flatMap((id) => [...(demoAvailability.get(Number(id)) || new Map())]
      .filter(([date]) => date >= from && date <= to)
      .map(([date, status]) => ({ venueId: Number(id), date, status })));
  }
  const placeholders = venueIds.map(() => '?').join(',');
  return rows(`SELECT venue_id AS venueId, DATE_FORMAT(available_date, '%Y-%m-%d') AS date, status FROM availability WHERE venue_id IN (${placeholders}) AND available_date BETWEEN ? AND ?`, [...venueIds, from, to]);
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function laterIso(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

app.get('/api/health', async (_req, res) => {
  if (!databaseConfigured) return res.json({ status: 'ok', storage: 'demo' });
  try {
    await rows('SELECT 1');
    res.json({ status: 'ok', storage: 'mysql' });
  } catch {
    res.status(503).json({ status: 'error', storage: 'mysql', database: 'unavailable' });
  }
});

app.get('/api/venues', async (req, res, next) => {
  try {
    const venues = await allVenues();
    const from = todayIso();
    const to = laterIso(120);
    const availability = await availabilityFor(venues.map((venue) => venue.id), from, to);
    const byVenue = new Map(venues.map((venue) => [Number(venue.id), []]));
    for (const date of availability) {
      if (date.status === 'open') byVenue.get(Number(date.venueId))?.push(date.date);
    }
    const requestedDate = typeof req.query.date === 'string' ? req.query.date : '';
    const city = typeof req.query.city === 'string' ? req.query.city.trim().toLowerCase() : '';
    const guests = Number(req.query.guests || 0);
    const result = venues
      .map((venue) => ({ ...venue, availableDates: byVenue.get(Number(venue.id)) || [] }))
      .filter((venue) => !city || `${venue.city} ${venue.region}`.toLowerCase().includes(city))
      .filter((venue) => !guests || Number(venue.capacity) >= guests)
      .filter((venue) => !requestedDate || venue.availableDates.includes(requestedDate));
    res.json({ venues: result, sampleData: !databaseConfigured || venues.some((venue) => Boolean(venue.isSample)) });
  } catch (error) {
    next(error);
  }
});

app.get('/api/venues/:slug', async (req, res, next) => {
  try {
    const venues = await allVenues();
    const venue = venues.find((item) => item.slug === req.params.slug);
    if (!venue) return res.status(404).json({ error: 'Venue not found.' });
    const dates = await availabilityFor([venue.id], todayIso(), laterIso(120));
    res.json({ venue: { ...venue, availableDates: dates.filter((item) => item.status === 'open').map((item) => item.date) }, sampleData: !databaseConfigured || Boolean(venue.isSample) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/venues/:slug/requests', async (req, res, next) => {
  try {
    const venue = (await allVenues()).find((item) => item.slug === req.params.slug);
    if (!venue) return res.status(404).json({ error: 'Venue not found.' });

    const eventDate = String(req.body?.eventDate || '');
    const contactName = String(req.body?.contactName || '').trim();
    const contactEmail = String(req.body?.contactEmail || '').trim().toLowerCase();
    const eventType = String(req.body?.eventType || '');
    const guestCount = Number(req.body?.guestCount);
    const notes = String(req.body?.notes || '').trim();
    const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(eventDate);
    const parsedDate = dateParts ? new Date(Date.UTC(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3]))) : null;

    if (!parsedDate || dateKey(parsedDate) !== eventDate || eventDate < todayIso() || eventDate > laterIso(365)) {
      return res.status(400).json({ error: 'Choose a valid event date within the next year.' });
    }
    if (contactName.length < 2 || contactName.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) || contactEmail.length > 190) {
      return res.status(400).json({ error: 'Enter your name and a valid email address.' });
    }
    if (!eventTypes.has(eventType) || !Number.isInteger(guestCount) || guestCount < 1 || guestCount > Number(venue.capacity) || notes.length > 2000) {
      return res.status(400).json({ error: 'Check the event type, guest count, and message.' });
    }

    const dates = await availabilityFor([Number(venue.id)], eventDate, eventDate);
    if (!dates.some((item) => item.date === eventDate && item.status === 'open')) {
      return res.status(409).json({ error: 'That date is no longer listed as available. Choose another open date.' });
    }

    const values = [Number(venue.id), eventDate, contactName, contactEmail, eventType, guestCount, notes];
    let savedRequest;
    if (databaseConfigured) {
      const result = await rows(
        'INSERT INTO booking_requests (venue_id, event_date, contact_name, contact_email, event_type, guest_count, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        values,
      );
      savedRequest = { id: result.insertId, status: 'new' };
    } else {
      savedRequest = addDemoBookingRequest({ venueId: Number(venue.id), eventDate, contactName, contactEmail, eventType, guestCount, notes });
    }
    res.status(201).json({ request: savedRequest, sampleData: !databaseConfigured });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const validation = validateVenueRegistration(req.body);
    if (validation.error) return res.status(400).json({ error: validation.error });
    const { email, password, name, city, region, venueType, capacity, startingPrice, description } = validation.values;
    const credentials = hashPassword(password);
    let owner;

    if (databaseConfigured) {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const slug = slugFor(name);
        const [venueResult] = await connection.execute(
          'INSERT INTO venues (slug, name, city, region, venue_type, capacity, starting_price, description, image_url, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, FALSE)',
          [slug, name, city, region, venueType, capacity, startingPrice, description, 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85'],
        );
        const [ownerResult] = await connection.execute(
          'INSERT INTO venue_owners (venue_id, email, password_salt, password_hash) VALUES (?, ?, ?, ?)',
          [venueResult.insertId, email, credentials.salt, credentials.hash],
        );
        await connection.commit();
        owner = {
          ownerId: ownerResult.insertId, email, venueId: venueResult.insertId, venueName: name, venueSlug: slug,
          name, slug, city, region, venueType, capacity, startingPrice, description,
        };
      } catch (error) {
        await connection.rollback();
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'An account with that email already exists.' });
        throw error;
      } finally {
        connection.release();
      }
    } else {
      const demoEmail = (process.env.DEMO_OWNER_EMAIL || 'owner@gather.demo').toLowerCase();
      if (email === demoEmail || demoOwners.has(email)) return res.status(409).json({ error: 'An account with that email already exists.' });
      const id = Math.max(...demoVenues.map((venue) => Number(venue.id)), 0) + 1;
      const slug = slugFor(name);
      const venue = {
        id, slug, name, city, region, venueType, capacity, startingPrice, description,
        imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85',
        isSample: true,
      };
      demoVenues.push(venue);
      demoAvailability.set(id, new Map());
      owner = { ownerId: id, email, venueId: id, venueName: name, venueSlug: slug, venue };
      demoOwners.set(email, { ownerId: id, email, venue, salt: credentials.salt, passwordHash: credentials.hash });
    }

    await createSession(res, owner.ownerId, owner.venue || owner, owner.email);
    res.status(201).json({ owner: ownerPayload(owner), sampleData: !databaseConfigured });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) return res.status(400).json({ error: 'Enter your email and password.' });

    let owner;
    if (databaseConfigured) {
      const found = await rows(
        `SELECT o.id AS ownerId, o.email, o.password_salt AS salt, o.password_hash AS passwordHash,
                v.id AS venueId, v.name AS venueName, v.slug AS venueSlug, v.name, v.city, v.region,
                v.venue_type AS venueType, v.capacity, v.starting_price AS startingPrice,
                v.description, v.image_url AS imageUrl
         FROM venue_owners o JOIN venues v ON v.id=o.venue_id WHERE o.email=? LIMIT 1`,
        [email],
      );
      owner = found[0];
      if (!owner || !safeCompare(scryptSync(password, owner.salt, 64).toString('hex'), owner.passwordHash)) {
        return res.status(401).json({ error: 'That email and password did not match.' });
      }
    } else {
      const registered = demoOwners.get(email);
      if (registered) {
        if (!safeCompare(scryptSync(password, registered.salt, 64).toString('hex'), registered.passwordHash)) {
          return res.status(401).json({ error: 'That email and password did not match.' });
        }
        owner = { ...registered, venueId: registered.venue.id, venueName: registered.venue.name, venueSlug: registered.venue.slug };
      } else {
        const expectedEmail = (process.env.DEMO_OWNER_EMAIL || 'owner@gather.demo').toLowerCase();
        const expectedPassword = process.env.DEMO_OWNER_PASSWORD || 'demo1234';
        if (email !== expectedEmail || password !== expectedPassword) return res.status(401).json({ error: 'That email and password did not match.' });
        owner = { ownerId: 1, email, venue: demoVenues[0], venueId: demoVenues[0].id, venueName: demoVenues[0].name, venueSlug: demoVenues[0].slug };
      }
    }

    await createSession(res, owner.ownerId, owner.venue || { venueId: owner.venueId, venueName: owner.venueName, venueSlug: owner.venueSlug, email: owner.email }, owner.email);
    res.json({ owner: ownerPayload(owner), sampleData: !databaseConfigured });
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/session', async (req, res, next) => {
  try {
    const owner = await getOwner(req);
    if (!owner) return res.json({ owner: null });
    res.json({ owner: ownerPayload({ email: owner.email || 'owner@gather.demo', ...owner }) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/logout', async (req, res, next) => {
  try {
    const token = parseCookies(req).gather_session;
    if (token && databaseConfigured) await rows('DELETE FROM owner_sessions WHERE token_hash=?', [tokenHash(token)]);
    if (token) demoSessions.delete(token);
    res.setHeader('Set-Cookie', 'gather_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.put('/api/owner/profile', requireOwner, async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const city = String(req.body?.city || '').trim();
    const region = String(req.body?.region || '').trim();
    const venueType = String(req.body?.venueType || '').trim();
    const capacity = Number(req.body?.capacity);
    const startingPrice = Number(req.body?.startingPrice);
    const description = String(req.body?.description || '').trim();
    if (name.length < 3 || name.length > 180 || city.length < 2 || city.length > 120 || region.length < 2 || region.length > 120
      || !venueType || venueType.length > 100 || !Number.isInteger(capacity) || capacity < 1 || capacity > 9999
      || !Number.isInteger(startingPrice) || startingPrice < 1 || startingPrice > 2000000 || description.length < 20 || description.length > 2000) {
      return res.status(400).json({ error: 'Check your venue details and description.' });
    }
    const venueId = Number(req.owner.venueId || req.owner.venue?.id || req.owner.id);
    if (databaseConfigured) {
      await rows('UPDATE venues SET name=?, city=?, region=?, venue_type=?, capacity=?, starting_price=?, description=? WHERE id=?',
        [name, city, region, venueType, capacity, startingPrice, description, venueId]);
      Object.assign(req.owner, { name, venueName: name, city, region, venueType, capacity, startingPrice, description });
    } else {
      const venue = req.owner.venue;
      if (!venue || Number(venue.id) !== venueId) return res.status(404).json({ error: 'Venue profile not found.' });
      Object.assign(venue, { name, city, region, venueType, capacity, startingPrice, description });
      Object.assign(req.owner, { venueName: name, venueSlug: venue.slug });
    }
    res.json({ owner: ownerPayload(req.owner) });
  } catch (error) {
    next(error);
  }
});

app.get('/api/owner/availability', requireOwner, async (req, res, next) => {
  try {
    const ownerVenue = req.owner.venue || req.owner;
    const venueId = ownerVenue.id || ownerVenue.venueId;
    const from = typeof req.query.from === 'string' ? req.query.from : todayIso();
    const to = typeof req.query.to === 'string' ? req.query.to : laterIso(60);
    const dates = await availabilityFor([venueId], from, to);
    res.json({ venue: { name: ownerVenue.name || ownerVenue.venueName, slug: ownerVenue.slug || ownerVenue.venueSlug }, dates });
  } catch (error) {
    next(error);
  }
});

app.put('/api/owner/availability', requireOwner, async (req, res, next) => {
  try {
    const { date, status } = req.body || {};
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !['open', 'blocked'].includes(status)) {
      return res.status(400).json({ error: 'Choose a valid date and set it to open or blocked.' });
    }
    if (date < todayIso() || date > laterIso(365)) return res.status(400).json({ error: 'Availability can be updated for dates within the next year.' });
    const ownerVenue = req.owner.venue || req.owner;
    const venueId = ownerVenue.id || ownerVenue.venueId;
    if (databaseConfigured) {
      await rows('INSERT INTO availability (venue_id, available_date, status) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE status=VALUES(status)', [venueId, date, status]);
    } else {
      demoAvailability.get(Number(venueId))?.set(date, status);
    }
    res.json({ date, status });
  } catch (error) {
    next(error);
  }
});

app.get('/api/owner/requests', requireOwner, async (req, res, next) => {
  try {
    const ownerVenue = req.owner.venue || req.owner;
    const venueId = Number(ownerVenue.id || ownerVenue.venueId);
    const status = typeof req.query.status === 'string' ? req.query.status : 'all';
    if (status !== 'all' && !requestStatuses.has(status)) return res.status(400).json({ error: 'Choose a valid request status.' });

    if (!databaseConfigured) {
      const requests = demoBookingRequests
        .filter((item) => item.venueId === venueId && (status === 'all' || item.status === status))
        .slice(0, 100);
      return res.json({ requests });
    }

    const statusClause = status === 'all' ? '' : ' AND status=?';
    const values = status === 'all' ? [venueId] : [venueId, status];
    const requests = await rows(
      `SELECT id, DATE_FORMAT(event_date, '%Y-%m-%d') AS eventDate, contact_name AS contactName,
              contact_email AS contactEmail, event_type AS eventType, guest_count AS guestCount,
              notes, status, created_at AS createdAt
       FROM booking_requests WHERE venue_id=?${statusClause} ORDER BY created_at DESC LIMIT 100`,
      values,
    );
    res.json({ requests });
  } catch (error) {
    next(error);
  }
});

app.put('/api/owner/requests/:id', requireOwner, async (req, res, next) => {
  try {
    const ownerVenue = req.owner.venue || req.owner;
    const venueId = Number(ownerVenue.id || ownerVenue.venueId);
    const requestId = Number(req.params.id);
    const status = String(req.body?.status || '');
    if (!Number.isSafeInteger(requestId) || requestId < 1 || !requestStatuses.has(status)) {
      return res.status(400).json({ error: 'Choose a valid request status.' });
    }

    if (!databaseConfigured) {
      const request = demoBookingRequests.find((item) => item.id === requestId && item.venueId === venueId);
      if (!request) return res.status(404).json({ error: 'Booking request not found.' });
      request.status = status;
      return res.json({ id: requestId, status });
    }

    const result = await rows('UPDATE booking_requests SET status=? WHERE id=? AND venue_id=?', [status, requestId, venueId]);
    if (!result.affectedRows) {
      const existing = await rows('SELECT id FROM booking_requests WHERE id=? AND venue_id=? LIMIT 1', [requestId, venueId]);
      if (!existing.length) return res.status(404).json({ error: 'Booking request not found.' });
    }
    res.json({ id: requestId, status });
  } catch (error) {
    next(error);
  }
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));

if (isProduction) {
  const dist = path.resolve(root, '../dist');
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

app.listen(port, '0.0.0.0', () => console.log(`Gather app listening on port ${port}`));

if (pool) {
  const shutdown = async () => {
    await pool.end();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
