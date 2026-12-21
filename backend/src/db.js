import Database from 'better-sqlite3';
import fs from 'fs';
import { config } from './config.js';

export function openDb(dbPath = config.dbPath) {
  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  return db;
}

export function initSchema(db, schemaPath = config.schemaPath) {
  const sql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(sql);
  db.pragma('foreign_keys = ON');
  return db;
}
