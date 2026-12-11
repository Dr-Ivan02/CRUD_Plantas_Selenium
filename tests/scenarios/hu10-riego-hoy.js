const assert = require('node:assert/strict');
const { login } = require('../support/flows');
const { addDaysIso, todayIsoDate } = require('../../src/services/watering');

const daysAgo = (days) => addDaysIso(todayIsoDate(), -days);

module.exports = [
  {
    id: 'TC-29',
    story: 'HU-10',
    type: 'feliz',
    title: 'Filtra las plantas que necesitan riego hoy y cuenta cuántas son',
    seed: () => [
      { name: 'Vencida', species: 'Aloe vera', water_every_days: 7, last_watered_at: daysAgo(10) },
      { name: 'Al día', species: 'Monstera', water_every_days: 7, last_watered_at: todayIsoDate() },
      { name: 'Sin riego', species: 'Helecho', water_every_days: 7 },
    ],
    run: async ({ browser: b }) => {
      await login(b);
      await b.waitForRowCount(3);
      assert.equal(await b.text('due-today-count'), '2');

      await b.click('due-today-filter');

      await b.waitForRowCount(2);
      assert.equal(await b.attribute('due-today-filter', 'aria-pressed'), 'true');
      assert.equal(await b.text('plants-count'), '3');
    },
  },
  {
    id: 'TC-30',
    story: 'HU-10',
    type: 'negativa',
    title: 'Avisa que todo está al día cuando ninguna planta necesita riego',
    seed: () => [
      { name: 'Cactus', species: 'Echinocactus', water_every_days: 21, last_watered_at: todayIsoDate() },
      { name: 'Orquídea', species: 'Phalaenopsis', water_every_days: 7, last_watered_at: todayIsoDate() },
    ],
    run: async ({ browser: b }) => {
      await login(b);
      assert.equal(await b.text('due-today-count'), '0');

      await b.click('due-today-filter');

      await b.waitForText('no-due-plants', 'al día con el riego');
      await b.waitForRowCount(0);
      assert.equal(await b.text('plants-count'), '2');
    },
  },
  {
    id: 'TC-31',
    story: 'HU-10',
    type: 'limites',
    title: 'Una planta vence justo el día que cumple su frecuencia y sale al regarla',
    seed: () => [
      { name: 'Vence hoy', species: 'Pothos', water_every_days: 7, last_watered_at: daysAgo(7) },
      { name: 'Vence mañana', species: 'Ficus', water_every_days: 7, last_watered_at: daysAgo(6) },
    ],
    run: async ({ browser: b }) => {
      await login(b);
      await b.waitForRowCount(2);
      assert.equal(await b.text('due-today-count'), '1');

      await b.click('due-today-filter');
      await b.waitForRowCount(1);
      assert.match(await b.text('plant-name-cell'), /Vence hoy/);

      await b.click('water-button-1');

      await b.waitForText('no-due-plants', 'al día con el riego');
      await b.waitForRowCount(0);
      assert.equal(await b.text('due-today-count'), '0');
    },
  },
];
