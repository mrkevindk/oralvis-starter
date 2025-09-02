const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'oralvis.db');
const db = new sqlite3.Database(dbPath);

// create tables if not exist
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS scans(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_name TEXT,
      patient_id TEXT,
      scan_type TEXT,
      region TEXT,
      image_url TEXT,
      uploaded_at TEXT
    )
  `);
});

module.exports = db;
