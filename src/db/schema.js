const fs = require('fs');
const path = require('path');
const db = require('./database');

const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

// Columnas añadidas después de la primera versión: se agregan si la base ya existía sin ellas
const ADDED_COLUMNS = [
  ['location', "TEXT NOT NULL DEFAULT 'General'"],
  ['last_watered_at', 'TEXT DEFAULT NULL'],
];

function createSchema() {
  db.exec(schemaSql);

  const existing = db.prepare('PRAGMA table_info(plants)').all().map((column) => column.name);
  ADDED_COLUMNS.forEach(([name, definition]) => {
    if (!existing.includes(name)) db.exec(`ALTER TABLE plants ADD COLUMN ${name} ${definition}`);
  });
}

module.exports = { createSchema };
