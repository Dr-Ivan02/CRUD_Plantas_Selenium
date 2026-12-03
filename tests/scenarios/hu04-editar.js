const assert = require('node:assert/strict');
const { login, submitPlantForm } = require('../support/flows');

const POTHOS = [{ name: 'Pothos', species: 'Epipremnum aureum', water_every_days: 7 }];

module.exports = [
  {
    id: 'TC-11',
    story: 'HU-04',
    type: 'feliz',
    title: 'Edita el nombre y la frecuencia de riego de una planta',
    seed: POTHOS,
    run: async ({ browser: b }) => {
      await login(b);
      await b.click('edit-button-1');
      await b.waitForText('form-title', 'Editar planta #1');
      assert.equal(await b.attribute('plant-name', 'value'), 'Pothos');
      assert.equal(await b.attribute('plant-species', 'value'), 'Epipremnum aureum');
      assert.equal(await b.attribute('plant-water', 'value'), '7');

      await submitPlantForm(b, { name: 'Pothos dorado', species: 'Epipremnum aureum', water: '5' });

      await b.waitForText('toast', 'Planta actualizada correctamente');
      await b.waitForText('plant-name-cell', 'Pothos dorado');
      assert.equal(await b.text('plant-water-cell'), '5');
    },
  },
  {
    id: 'TC-12',
    story: 'HU-04',
    type: 'negativa',
    title: 'No guarda una edición con 0 días de riego',
    seed: POTHOS,
    run: async ({ browser: b }) => {
      await login(b);
      await b.click('edit-button-1');
      await b.type('plant-water', '0');
      await b.click('save-button');

      await b.waitForText('form-error', 'entre 1 y 365');
      assert.equal(await b.text('plant-water-cell'), '7');
      assert.equal(await b.text('plant-name-cell'), 'Pothos');
    },
  },
  {
    id: 'TC-13',
    story: 'HU-04',
    type: 'limites',
    title: 'Acepta 1 día de riego y un nombre de exactamente 50 caracteres',
    seed: POTHOS,
    run: async ({ browser: b }) => {
      const longestName = 'P'.repeat(50);
      await login(b);

      await b.click('edit-button-1');
      await b.type('plant-water', '1');
      await b.click('save-button');
      await b.waitForText('toast', 'Planta actualizada correctamente');
      await b.waitForText('plant-water-cell', '1');

      await b.click('edit-button-1');
      await b.type('plant-name', longestName);
      await b.click('save-button');
      await b.waitForText('plant-name-cell', longestName);
    },
  },
];
