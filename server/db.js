import mysql from 'mysql2/promise';

const requiredDatabaseVariables = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const configuredPort = Number(process.env.DB_PORT);
const validDatabasePort = Number.isInteger(configuredPort) && configuredPort >= 1 && configuredPort <= 65535;
export const databaseConfigured = requiredDatabaseVariables.every((name) => Boolean(process.env[name])) && validDatabasePort;

export const pool = databaseConfigured
  ? mysql.createPool({
      host: process.env.DB_HOST,
      port: configuredPort,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      waitForConnections: true,
      connectionLimit: 5,
      dateStrings: true,
      timezone: 'Z',
    })
  : null;

if (process.env.DATABASE_URL) {
  console.warn('DATABASE_URL is ignored; this app uses DB_HOST, DB_PORT, DB_NAME, DB_USER, and DB_PASSWORD only.');
}

if (pool) {
  pool.query('SELECT 1')
    .then(() => console.log('Connected to MySQL'))
    .catch((error) => console.error('MySQL connection error:', error.code || 'UNKNOWN'));
}

export async function rows(sql, params = []) {
  if (!pool) throw new Error('Database is not configured.');
  const [result] = await pool.execute(sql, params);
  return result;
}
