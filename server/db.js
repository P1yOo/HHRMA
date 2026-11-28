import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

export const pool = new Pool(
  connectionString
    ? {
        connectionString,
        ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false }
      }
    : {
        host: process.env.PGHOST || 'localhost',
        port: Number(process.env.PGPORT) || 5432,
        user: process.env.PGUSER || 'postgres',
        password: process.env.PGPASSWORD || 'postgres',
        database: process.env.PGDATABASE || 'hhrma'
      }
);

// Fallback in-memory store if postgres is not yet connected or during local trial
export const memoryStore = {
  sessions: new Map(),
  trials: new Map(),
  logs: []
};

let isConnected = false;

pool.query('SELECT NOW()')
  .then(() => {
    isConnected = true;
    console.log('✅ PostgreSQL connected successfully');
  })
  .catch((err) => {
    console.warn('⚠️ PostgreSQL connection failed, operating with in-memory store for experiment resilience:', err.message);
  });

export function hasDb() {
  return isConnected;
}
