import 'dotenv/config';
import { randomBytes, scryptSync } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { rows, pool, databaseConfigured } from './db.js';

if (!databaseConfigured) {
  console.error('Set DB_HOST, DB_PORT, DB_NAME, DB_USER, and DB_PASSWORD before seeding.');
  process.exit(1);
}
const email = process.env.SEED_OWNER_EMAIL || 'owner@example.com';
const password = process.env.SEED_OWNER_PASSWORD;
if (!password || password.length < 12) {
  console.error('Set SEED_OWNER_PASSWORD to a password with at least 12 characters.');
  process.exit(1);
}

const schemaPath = fileURLToPath(new URL('./schema.sql', import.meta.url));
const schema = await readFile(schemaPath, 'utf8');
for (const statement of schema.split(';').map((part) => part.trim()).filter(Boolean)) {
  await rows(statement);
}

const venues = [
  ['the-glasshouse', 'The Glasshouse', 'Brooklyn', 'New York', 'Garden & greenhouse', 120, 2800, 'A light-filled greenhouse with a private garden, made for long dinners and joyful celebrations.', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=85'],
  ['cedar-and-stone', 'Cedar & Stone', 'Hudson Valley', 'New York', 'Barn & estate', 180, 4200, 'An easygoing farmhouse estate with a big timber hall, rolling lawns, and room to make the day your own.', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=85'],
  ['little-owl-loft', 'Little Owl Loft', 'Brooklyn', 'New York', 'Loft & studio', 70, 1600, 'A warm, brick-walled loft with a rooftop terrace for small weddings, launch parties, and everything in between.', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=85'],
  ['shoreline-house', 'Shoreline House', 'Montauk', 'New York', 'Coastal & outdoor', 100, 3500, 'A relaxed coastal home with a lawn that opens onto the dunes, ready for a sunset celebration.', 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=85'],
];

for (const venue of venues) {
  await rows(
    `INSERT INTO venues (slug, name, city, region, venue_type, capacity, starting_price, description, image_url, is_sample)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)
     ON DUPLICATE KEY UPDATE name=VALUES(name), city=VALUES(city), region=VALUES(region), venue_type=VALUES(venue_type), capacity=VALUES(capacity), starting_price=VALUES(starting_price), description=VALUES(description), image_url=VALUES(image_url), is_sample=TRUE`,
    venue,
  );
}

const [found] = await pool.execute('SELECT id FROM venues WHERE slug = ? LIMIT 1', ['the-glasshouse']);
const salt = randomBytes(16).toString('hex');
const hash = scryptSync(password, salt, 64).toString('hex');
await rows(
  `INSERT INTO venue_owners (venue_id, email, password_salt, password_hash)
   VALUES (?, ?, ?, ?)
   ON DUPLICATE KEY UPDATE venue_id=VALUES(venue_id), password_salt=VALUES(password_salt), password_hash=VALUES(password_hash)`,
  [found[0].id, email.toLowerCase(), salt, hash],
);

// Add a small forward-looking availability window so the seeded listing has live-looking dates.
for (let offset = 2; offset <= 90; offset += 1) {
  const date = new Date();
  date.setUTCHours(12, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  if (date.getUTCDay() === 5 || date.getUTCDay() === 6) {
    const iso = date.toISOString().slice(0, 10);
    for (const [index, slug] of ['the-glasshouse', 'cedar-and-stone', 'little-owl-loft', 'shoreline-house'].entries()) {
      if ((offset + index) % 4 === 0) {
        const [venueRows] = await pool.execute('SELECT id FROM venues WHERE slug = ?', [slug]);
        await rows('INSERT IGNORE INTO availability (venue_id, available_date, status) VALUES (?, ?, ?)', [venueRows[0].id, iso, 'open']);
      }
    }
  }
}

console.log(`Seeded sample venues. Owner login: ${email}`);
await pool.end();
