CREATE TABLE IF NOT EXISTS plants (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  name             TEXT    NOT NULL,
  species          TEXT    NOT NULL,
  water_every_days INTEGER NOT NULL DEFAULT 7,
  location         TEXT    NOT NULL DEFAULT 'General',
  last_watered_at  TEXT    DEFAULT NULL,
  created_at       TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);
