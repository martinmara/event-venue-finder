import mysql from 'mysql2/promise';

const required = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
export const databaseConfigured = required.every((name) => process.env[name]);

export const pool = databaseConfigured
  ? mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      waitForConnections: true,
      connectionLimit: 5,
      dateStrings: true,
      timezone: 'Z',
    })
  : null;

export async function rows(sql, params = []) {
  if (!pool) throw new Error('Database is not configured.');
  const [result] = await pool.execute(sql, params);
  return result;
}
