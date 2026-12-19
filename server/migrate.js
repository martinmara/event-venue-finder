import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { databaseConfigured, pool, rows } from './db.js';

if (!databaseConfigured) {
  console.error('Set DB_HOST, DB_PORT, DB_NAME, DB_USER, and DB_PASSWORD before migrating.');
  process.exit(1);
}

try {
  const migrationPath = fileURLToPath(new URL('./migrations/001_booking_requests.sql', import.meta.url));
  const migration = await readFile(migrationPath, 'utf8');
  await rows(migration);
  console.log('Applied the booking requests migration.');
} catch (error) {
  console.error('Migration failed:', error.code || 'UNKNOWN');
  process.exitCode = 1;
} finally {
  await pool.end();
}
