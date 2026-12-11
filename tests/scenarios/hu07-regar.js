const assert = require('node:assert/strict');
const { login } = require('../support/flows');
const { addDaysIso, todayIsoDate } = require('../../src/services/watering');

const FICUS = [{ name: 'Ficus', species: 'Ficus lyrata', water_every_days: 7 }];
const DAILY = [{ name: 'Albahaca', species: 'Ocimum basilicum', water_every_days: 1 }];

module.exports = [
  {
    id: 'TC-20',
    story: 'HU-07',
    type: 'feliz',
    title: 'Marca una planta como regada hoy y calcula el próximo riego',
    seed: FICUS,
    run: async ({ browser: b }) => {
      const nextWater = addDaysIso(todayIsoDate(), 7);
      await login(b);
      await b.waitForText('plant-next-water-cell', 'Sin riego');

      await b.click('water-button-1');

      await b.waitForText('toast', 'Riego registrado para hoy');
      await b.waitForText('plant-next-water-cell', `${nextWater} (en 7 d)`);
      assert.equal(await b.text('due-today-count'), '0');
    },
  },
  {
    id: 'TC-21',
    story: 'HU-07',
    type: 'negativa',
    title: 'Regar una planta que no existe responde 404 y no altera el inventario',
    seed: FICUS,
    run: async ({ browser: b }) => {
      await login(b);

      assert.equal(await b.apiStatus('POST', '/api/plants/999/water'), 404);
      assert.equal(await b.apiStatus('POST', '/api/plants/0/water'), 400);

      await b.waitForRowCount(1);
      await b.waitForText('plant-next-water-cell', 'Sin riego');
      assert.equal(await b.text('plants-count'), '1');
    },
  },
  {
    id: 'TC-22',
    story: 'HU-07',
    type: 'limites',
    title: 'Con riego cada 1 día el próximo riego queda para mañana',
    seed: DAILY,
    run: async ({ browser: b }) => {
      const tomorrow = addDaysIso(todayIsoDate(), 1);
      await login(b);

      await b.click('water-button-1');

      await b.waitForText('plant-next-water-cell', `${tomorrow} (en 1 d)`);
      assert.equal(await b.text('plant-water-cell'), '1');
    },
  },
];
