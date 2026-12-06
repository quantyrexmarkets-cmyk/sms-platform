import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbWrapper = null;

export async function getDb() {
  if (dbWrapper) return dbWrapper;

  const dbPath = path.join(__dirname, '../../database.sqlite');
  const db = new DatabaseSync(dbPath);

  // Wrapper providing clean async methods (get, all, run, exec)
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

  console.log('📦 Built-in Node SQLite Database connected & tables initialized');
  return dbWrapper;
}
