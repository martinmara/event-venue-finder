import mysql from 'mysql2/promise';

const databaseUrl = process.env.DATABASE_URL;
export const databaseConfigured = Boolean(databaseUrl);

export const pool = databaseConfigured
  ? mysql.createPool(databaseUrl, {
      waitForConnections: true,
      connectionLimit: 5,
      dateStrings: true,
      timezone: 'Z',
    })
  : null;

if (pool) {
  pool.query('SELECT 1')
    .then(() => console.log('Connected to MySQL'))
    .catch((error) => console.error('MySQL connection error:', error.message));
}

export async function rows(sql, params = []) {
  if (!pool) throw new Error('Database is not configured.');
  const [result] = await pool.execute(sql, params);
  return result;
}
