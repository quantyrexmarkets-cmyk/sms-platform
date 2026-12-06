import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbWrapper = null;

export async function getDb() {
  if (dbWrapper) return dbWrapper;

  // In Vercel serverless, root directory is read-only. Store in /tmp instead.
  const isVercel = process.env.VERCEL === '1';
  const dbPath = isVercel 
    ? path.join(os.tmpdir(), 'database.sqlite') 
    : path.join(__dirname, '../../database.sqlite');

  const db = new DatabaseSync(dbPath);

  dbWrapper = {
    exec: async (sql) => db.exec(sql),
    get: async (sql, params = []) => {
      const stmt = db.prepare(sql);
      return stmt.get(...params);
    },
    all: async (sql, params = []) => {
      const stmt = db.prepare(sql);
      return stmt.all(...params);
    },
    run: async (sql, params = []) => {
      const stmt = db.prepare(sql);
      const result = stmt.run(...params);
      return {
        lastID: Number(result.lastInsertRowid),
        changes: Number(result.changes)
      };
    }
  };

  // Initialize Tables
  await dbWrapper.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      balance REAL DEFAULT 0.00,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      provider_name TEXT DEFAULT 'mock',
      provider_order_id TEXT NOT NULL,
      service TEXT NOT NULL,
      country TEXT NOT NULL,
      phone_number TEXT NOT NULL,
      cost REAL NOT NULL,
      status TEXT DEFAULT 'PENDING',
      sms_code TEXT DEFAULT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      type TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    );
  `);

  try {
    await dbWrapper.exec(`ALTER TABLE orders ADD COLUMN provider_name TEXT DEFAULT 'mock';`);
  } catch (e) {
    // Column already exists, ignore
  }

  console.log(`📦 SQLite Database connected (${isVercel ? 'Vercel /tmp' : 'Local Disk'})`);
  return dbWrapper;
}
