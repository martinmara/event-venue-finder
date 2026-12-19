import 'dotenv/config';
import { randomBytes, scryptSync } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { pool, databaseConfigured } from './db.js';

if (!databaseConfigured) {
  console.error('Set DB_HOST, DB_PORT, DB_NAME, DB_USER, and DB_PASSWORD before adding a venue.');
  process.exit(1);
}

const rl = createInterface({ input, output });
async function ask(label, fallback = '') {
  const suffix = fallback ? ` (${fallback})` : '';
  const answer = (await rl.question(`${label}${suffix}: `)).trim();
  return answer || fallback;
}

function slugify(value) {
  return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

try {
  console.log('Add a venue listing and its first owner account.\n');
  const name = await ask('Venue name');
  const city = await ask('City');
  const region = await ask('State / region');
  const venueType = await ask('Venue type', 'Event space');
  const capacity = Number(await ask('Guest capacity', '100'));
  const startingPrice = Number(await ask('Starting price (USD)', '2500'));
  const description = await ask('Short description');
  const imageUrl = await ask('Cover image URL', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=85');
  const email = (await ask('Owner email')).toLowerCase();
  const password = await ask('Temporary owner password (12+ characters)');

  if (!name || !city || !region || !description || !email.includes('@') || !Number.isInteger(capacity) || capacity < 1 || !Number.isInteger(startingPrice) || startingPrice < 0 || password.length < 12) {
    throw new Error('Please enter a name, location, description, valid email, positive capacity, non-negative price, and password with at least 12 characters.');
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const baseSlug = slugify(name) || 'venue';
    const slug = `${baseSlug}-${randomBytes(3).toString('hex')}`;
    const [venueResult] = await connection.execute(
      'INSERT INTO venues (slug, name, city, region, venue_type, capacity, starting_price, description, image_url, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, FALSE)',
      [slug, name, city, region, venueType, capacity, startingPrice, description, imageUrl, false],
    );
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    await connection.execute('INSERT INTO venue_owners (venue_id, email, password_salt, password_hash) VALUES (?, ?, ?, ?)', [venueResult.insertId, email, salt, hash]);
    await connection.commit();
    console.log(`\nCreated ${name} at /${slug}.`);
    console.log(`Owner login: ${email}`);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
} catch (error) {
  console.error(`\nCould not add venue: ${error.message}`);
  process.exitCode = 1;
} finally {
  rl.close();
  await pool.end();
}
