const path = require('path');
const Database = require('better-sqlite3');

// Database file location
const dbPath = path.join(__dirname, 'students.db');

// Connect to the database
const db = new Database(dbPath);

// Create students table if it does not exist
db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name    TEXT NOT NULL,
    email        TEXT NOT NULL UNIQUE,
    mobile       TEXT NOT NULL,
    course       TEXT NOT NULL,
    college_name TEXT NOT NULL,
    created_at   TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  )
`);

module.exports = db;