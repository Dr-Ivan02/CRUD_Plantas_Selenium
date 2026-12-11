const assert = require('node:assert/strict');
const { login, submitPlantForm } = require('../support/flows');

const GARDEN = [
  { name: 'Aloe del balcón', species: 'Aloe vera', water_every_days: 14, location: 'Balcón' },
  { name: 'Monstera', species: 'Monstera deliciosa', water_every_days: 10, location: 'Sala' },
  { name: 'Helecho', species: 'Nephrolepis exaltata', water_every_days: 3, location: 'Sala' },
];
const ONE_PLANT = [{ name: 'Cactus', species: 'Echinocactus grusonii', water_every_days: 21 }];

module.exports = [
  {
    id: 'TC-26',
    story: 'HU-09',
    type: 'feliz',
    title: 'Registra una planta con ubicación y filtra el inventario por ella',
    seed: GARDEN,
    run: async ({ browser: b }) => {
      await login(b);
      await b.waitForRowCount(3);

      await submitPlantForm(b, {
        name: 'Orquídea',
        species: 'Phalaenopsis',
        water: '7',
        location: 'Terraza',
      });
      await b.waitForText('toast', 'Planta registrada correctamente');
      await b.waitForRowCount(4);
      await b.waitForText('plant-row-4', 'Terraza');

      await b.select('location-filter', 'Sala');
      await b.waitForRowCount(2);
      assert.equal(await b.text('plants-count'), '4');

      await b.select('location-filter', 'Terraza');
      await b.waitForRowCount(1);
      assert.match(await b.text('plant-name-cell'), /Orquídea/);

      await b.select('location-filter', '');
      await b.waitForRowCount(4);
    },
  },
  {
    id: 'TC-27',
    story: 'HU-09',
    type: 'negativa',
    title: 'Rechaza una ubicación de 41 caracteres',
    run: async ({ browser: b }) => {
      await login(b);

      await submitPlantForm(b, {
        name: 'Ficus',
        species: 'Ficus lyrata',
        water: '7',
        location: 'U'.repeat(41),
      });

      await b.waitForText('form-error', 'La ubicación no puede superar 40 caracteres');
      assert.equal(await b.attribute('plant-location', 'aria-invalid'), 'true');
      await b.waitForRowCount(0);
    },
  },
  {
    id: 'TC-28',
    story: 'HU-09',
    type: 'limites',
    title: 'Acepta 40 caracteres y usa General cuando la ubicación queda vacía',
    seed: ONE_PLANT,
    run: async ({ browser: b }) => {
      const longest = 'U'.repeat(40);
      await login(b);
      await b.waitForText('plant-location-cell', 'General');

      await submitPlantForm(b, {
        name: 'Ficus',
        species: 'Ficus lyrata',
        water: '7',
        location: longest,
      });

      await b.waitForText('toast', 'Planta registrada correctamente');
      await b.waitForRowCount(2);
      await b.waitForText('plant-row-2', longest);
    },
  },
];
