import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'land_registry_db',
  password: process.env.DB_PASS || '',
  port: parseInt(process.env.DB_PORT || '5432'),
});

pool.on('connect', () => {
  console.log(' connected to PostgreSQL database (land_registry_db)');
});

pool.on('error', (err) => {
  console.error(' Unexpected error on idle PostgreSQL client', err);
});

export const query = (text, params) => pool.query(text, params);
