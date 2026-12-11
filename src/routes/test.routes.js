const { Router } = require('express');
const db = require('../db/database');
const plants = require('../repositories/plants.repository');
const { seedAdminUser, ADMIN_EMAIL } = require('../db/seed');

const router = Router();

// Deja la base en un estado conocido antes de cada escenario
router.post('/reset', (req, res) => {
  const { plants: initialPlants = [] } = req.body;

  db.exec('DELETE FROM plants');
  db.exec("DELETE FROM sqlite_sequence WHERE name = 'plants'");
  // Las cuentas creadas por escenarios de registro no deben sobrevivir al siguiente
  db.prepare('DELETE FROM users WHERE email != ?').run(ADMIN_EMAIL);
  seedAdminUser();
  initialPlants.forEach((plant) => plants.create(plant));

  res.json({ plants: plants.findAll().length });
});

module.exports = router;
