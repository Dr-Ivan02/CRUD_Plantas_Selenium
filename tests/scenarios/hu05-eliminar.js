const assert = require('node:assert/strict');
const { login } = require('../support/flows');

const TWO_PLANTS = [
  { name: 'Cactus', species: 'Echinocactus grusonii', water_every_days: 21 },
  { name: 'Orquídea', species: 'Phalaenopsis', water_every_days: 7 },
];

module.exports = [
  {
    id: 'TC-14',
    story: 'HU-05',
    type: 'feliz',
    title: 'Elimina una planta después de confirmar',
    seed: TWO_PLANTS,
    run: async ({ browser: b }) => {
      await login(b);
      await b.click('delete-button-1');
      await b.waitForText('confirm-message', 'Cactus');
      await b.click('confirm-delete-button');

      await b.waitForText('toast', 'Planta eliminada correctamente');
      await b.waitForRowCount(1);
      assert.equal(await b.text('plant-name-cell'), 'Orquídea');
      assert.equal(await b.text('plants-count'), '1');
    },
  },
  {
    id: 'TC-15',
    story: 'HU-05',
    type: 'negativa',
    title: 'Conserva la planta al cancelar la eliminación',
    seed: TWO_PLANTS,
    run: async ({ browser: b }) => {
      await login(b);
      await b.click('delete-button-1');
      await b.waitVisible('confirm-modal');
      await b.click('cancel-delete-button');

      await b.waitHidden('confirm-modal');
      await b.waitForRowCount(2);
      assert.equal(await b.text('plants-count'), '2');
    },
  },
  {
    id: 'TC-16',
    story: 'HU-05',
    type: 'limites',
    title: 'Elimina la última planta y muestra el estado vacío',
    seed: [TWO_PLANTS[0]],
    run: async ({ browser: b }) => {
      await login(b);
      await b.click('delete-button-1');
      await b.click('confirm-delete-button');

      await b.waitForText('empty-state', 'No hay plantas registradas');
      await b.waitForRowCount(0);
      assert.equal(await b.text('plants-count'), '0');
    },
  },
];
