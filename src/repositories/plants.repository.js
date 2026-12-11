const db = require('../db/database');
const { todayIsoDate, withWateringInfo } = require('../services/watering');

function findAll({ dueOnly = false } = {}) {
  const plants = db.prepare('SELECT * FROM plants ORDER BY id').all().map((row) => withWateringInfo(row));
  return dueOnly ? plants.filter((plant) => plant.needs_water_today) : plants;
}

function findById(id) {
  const row = db.prepare('SELECT * FROM plants WHERE id = ?').get(id);
  return row ? withWateringInfo(row) : undefined;
}

function create({ name, species, water_every_days = 7, location = 'General', last_watered_at = null }) {
  const { lastInsertRowid } = db
    .prepare(
      'INSERT INTO plants (name, species, water_every_days, location, last_watered_at) VALUES (?, ?, ?, ?, ?)'
    )
    .run(name, species, water_every_days, location, last_watered_at);
  return findById(lastInsertRowid);
}

// No toca last_watered_at: editar los datos no cuenta como regar
function update(id, { name, species, water_every_days, location = 'General' }) {
  const { changes } = db
    .prepare('UPDATE plants SET name = ?, species = ?, water_every_days = ?, location = ? WHERE id = ?')
    .run(name, species, water_every_days, location, id);
  return changes > 0 ? findById(id) : undefined;
}

function markWatered(id, dateIso = todayIsoDate()) {
  const { changes } = db.prepare('UPDATE plants SET last_watered_at = ? WHERE id = ?').run(dateIso, id);
  return changes > 0 ? findById(id) : undefined;
}

function remove(id) {
  const { changes } = db.prepare('DELETE FROM plants WHERE id = ?').run(id);
  return changes > 0;
}

module.exports = { findAll, findById, create, update, markWatered, remove };
