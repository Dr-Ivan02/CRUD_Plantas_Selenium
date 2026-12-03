const assert = require('node:assert/strict');
const { login } = require('../support/flows');

const GARDEN = [
  { name: 'Aloe del balcón', species: 'Aloe vera', water_every_days: 14 },
  { name: 'Monstera de la sala', species: 'Monstera deliciosa', water_every_days: 10 },
  { name: 'Helecho del baño', species: 'Nephrolepis exaltata', water_every_days: 3 },
];

module.exports = [
  {
    id: 'TC-08',
    story: 'HU-03',
    type: 'feliz',
    title: 'Lista todas las plantas y filtra por nombre y por especie',
    seed: GARDEN,
    run: async ({ browser: b }) => {
      await login(b);
      await b.waitForRowCount(3);
      assert.equal(await b.text('plants-count'), '3');

      await b.type('search-input', 'aloe');
      await b.waitForRowCount(1);
      assert.match(await b.text('plant-name-cell'), /Aloe/);

      // 'nephro' solo aparece en la especie del helecho, no en ningún nombre
      await b.type('search-input', 'nephro');
      await b.waitForRowCount(1);
      assert.match(await b.text('plant-name-cell'), /Helecho/);
    },
  },
  {
    id: 'TC-09',
    story: 'HU-03',
    type: 'negativa',
    title: 'Muestra un aviso cuando la búsqueda no encuentra coincidencias',
    seed: GARDEN,
    run: async ({ browser: b }) => {
      await login(b);
      await b.type('search-input', 'zzzz-no-existe');

      await b.waitForText('no-results', 'No se encontraron plantas');
      await b.waitForRowCount(0);
      assert.equal(await b.text('plants-count'), '3');
    },
  },
  {
    id: 'TC-10',
    story: 'HU-03',
    type: 'limites',
    title: 'Muestra el estado vacío cuando no hay plantas registradas',
    seed: [],
    run: async ({ browser: b }) => {
      await login(b);

      await b.waitForText('empty-state', 'No hay plantas registradas');
      await b.waitForRowCount(0);
      assert.equal(await b.text('plants-count'), '0');
      assert.equal(await b.isDisplayed('plants-table'), false);
    },
  },
];
