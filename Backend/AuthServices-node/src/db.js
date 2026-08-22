const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'auth.db');

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT DEFAULT '',
    role TEXT DEFAULT 'alumno',
    created_at TEXT DEFAULT (datetime('now')),
    last_login TEXT,
    is_active INTEGER DEFAULT 1,
    is_email_verified INTEGER DEFAULT 0,
    email_verification_token TEXT,
    email_verification_token_expiry TEXT,
    password_reset_token TEXT,
    password_reset_token_expiry TEXT,
    refresh_token TEXT,
    refresh_token_expiry TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  CREATE INDEX IF NOT EXISTS idx_users_last_login ON users(last_login);
  CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);

  CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT DEFAULT '',
    color TEXT DEFAULT '#ffffff',
    is_pinned INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
  CREATE INDEX IF NOT EXISTS idx_notes_is_pinned ON notes(is_pinned);
  CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at);

  CREATE TABLE IF NOT EXISTS subjects (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    teacher TEXT DEFAULT '',
    color TEXT DEFAULT '#2196f3',
    schedule TEXT DEFAULT '',
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_subjects_user_id ON subjects(user_id);
  CREATE INDEX IF NOT EXISTS idx_subjects_is_active ON subjects(is_active);
`);

// Migrations: add columns if they don't exist
try { db.exec(`ALTER TABLE users ADD COLUMN name TEXT DEFAULT ''`); } catch(e) {}
try { db.exec(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'alumno'`); } catch(e) {}

// Ensure admin user exists (credentials via environment variables)
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

if (adminEmail && adminPassword) {
  const adminUser = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  if (!adminUser) {
    const id = uuidv4();
    const hash = bcrypt.hashSync(adminPassword, 12);
    db.prepare(`INSERT INTO users (id, email, password_hash, name, role, is_email_verified) VALUES (?, ?, ?, ?, ?, 1)`)
      .run(id, adminEmail, hash, process.env.ADMIN_NAME || 'Admin', 'administrador');
    console.log(`[DB] Admin user created: ${adminEmail}`);
  } else {
    db.prepare(`UPDATE users SET role = 'administrador', is_email_verified = 1, is_active = 1 WHERE email = ?`).run(adminEmail);
  }
} else {
  console.log('[DB] ADMIN_EMAIL/ADMIN_PASSWORD no configuradas: no se crea usuario admin');
}

module.exports = db;
