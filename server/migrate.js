import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { databaseConfigured, pool, rows } from './db.js';

if (!databaseConfigured) {
  console.error('Set DB_HOST, DB_PORT, DB_NAME, DB_USER, and DB_PASSWORD before migrating.');
  process.exit(1);
}

try {
  const migrations = ['000_venue_core.sql', '001_booking_requests.sql', '002_events_ticket_marketplace.sql', '003_event_venue_links.sql'];
  for (const filename of migrations) {
    const migrationPath = fileURLToPath(new URL(`./migrations/${filename}`, import.meta.url));
    const statements = (await readFile(migrationPath, 'utf8')).split(';').map((statement) => statement.trim()).filter(Boolean);
    for (const statement of statements) await rows(statement);
    console.log(`Applied ${filename}.`);
  }
} catch (error) {
  console.error('Migration failed:', error.code || 'UNKNOWN');
  process.exitCode = 1;
} finally {
  await pool.end();
}
