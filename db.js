import Database from 'better-sqlite3';
import fs from 'fs';
import { config } from './config.js';

export function openDb(dbPath = config.dbPath) {
  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  return db;
}

export function ensureMigrations(db) {
  // Add optional booking-extension columns to existing databases created before the policy update.
  const bookingCols = new Set(db.prepare('PRAGMA table_info(bookings)').all().map((c) => c.name));
  const additions = [
    ['passport_number', "TEXT NOT NULL DEFAULT ''"],
    ['passport_expiry', "TEXT NOT NULL DEFAULT ''"],
    ['nationality', "TEXT NOT NULL DEFAULT ''"],
    ['refund_amount', 'NUMERIC'],
    ['refund_fee', 'NUMERIC'],
    ['refund_ref', 'TEXT'],
    ['change_count', 'INTEGER NOT NULL DEFAULT 0'],
    ['change_fee_total', 'NUMERIC NOT NULL DEFAULT 0'],
    ['updated_at', 'TEXT'],
  ];
  for (const [name, ddl] of additions) {
    if (!bookingCols.has(name)) db.exec(`ALTER TABLE bookings ADD COLUMN ${name} ${ddl}`);
  }
  // Optional transit / layover support for connecting flights.
  const flightCols = new Set(db.prepare('PRAGMA table_info(flights)').all().map((c) => c.name));
  if (!flightCols.has('transit_airport_id')) db.exec('ALTER TABLE flights ADD COLUMN transit_airport_id INTEGER REFERENCES airports(id)');
  if (!flightCols.has('layover_minutes')) db.exec('ALTER TABLE flights ADD COLUMN layover_minutes INTEGER');
  return db;
}

export function initSchema(db, schemaPath = config.schemaPath) {
  const sql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(sql);
  ensureMigrations(db);
  db.pragma('foreign_keys = ON');
  return db;
}
