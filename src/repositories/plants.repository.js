const db = require('../db/database');

function findAll() {
  return db.prepare('SELECT * FROM plants ORDER BY id').all();
}

function findById(id) {
  return db.prepare('SELECT * FROM plants WHERE id = ?').get(id);
}

function create({ name, species, water_every_days = 7, location = 'General' }) {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO plants (name, species, water_every_days, location) VALUES (?, ?, ?, ?)')
    .run(name, species, water_every_days, location);
  return findById(lastInsertRowid);
}

function update(id, { name, species, water_every_days, location = 'General' }) {
  const { changes } = db
    .prepare('UPDATE plants SET name = ?, species = ?, water_every_days = ?, location = ? WHERE id = ?')
    .run(name, species, water_every_days, location, id);
  return changes > 0 ? findById(id) : undefined;
}

function remove(id) {
  const { changes } = db.prepare('DELETE FROM plants WHERE id = ?').run(id);
  return changes > 0;
}

module.exports = { findAll, findById, create, update, remove };