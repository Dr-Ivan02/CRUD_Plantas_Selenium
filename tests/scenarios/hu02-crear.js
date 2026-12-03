const assert = require('node:assert/strict');
const { login, submitPlantForm } = require('../support/flows');

const MONSTERA = { name: 'Monstera de la sala', species: 'Monstera deliciosa', water: '10' };

module.exports = [
  {
    id: 'TC-05',
    story: 'HU-02',
    type: 'feliz',
    title: 'Registra una planta con datos válidos',
    run: async ({ browser: b }) => {
      await login(b);
      await submitPlantForm(b, MONSTERA);

      await b.waitForText('toast', 'Planta registrada correctamente');
      await b.waitForRowCount(1);
      assert.equal(await b.text('plant-name-cell'), MONSTERA.name);
      assert.equal(await b.text('plant-species-cell'), MONSTERA.species);
      assert.equal(await b.text('plant-water-cell'), MONSTERA.water);
      assert.equal(await b.text('plants-count'), '1');
    },
  },
  {
    id: 'TC-06',
    story: 'HU-02',
    type: 'negativa',
    title: 'No registra una planta con el formulario vacío',
    run: async ({ browser: b }) => {
      await login(b);
      await b.click('save-button');

      await b.waitForText('form-error', 'El nombre es obligatorio');
      await b.waitForText('form-error', 'La especie es obligatoria');
      assert.equal(await b.attribute('plant-name', 'aria-invalid'), 'true');
      assert.equal(await b.attribute('plant-water', 'aria-invalid'), 'false');
      await b.waitForRowCount(0);
      assert.equal(await b.text('plants-count'), '0');
    },
  },
  {
    id: 'TC-07',
    story: 'HU-02',
    type: 'limites',
    title: 'Acepta 365 días de riego y rechaza 366 y nombres de 51 caracteres',
    run: async ({ browser: b }) => {
      await login(b);

      await submitPlantForm(b, { ...MONSTERA, water: '365' });
      await b.waitForText('toast', 'Planta registrada correctamente');
      await b.waitForRowCount(1);

      await submitPlantForm(b, { ...MONSTERA, name: 'Ficus', water: '366' });
      await b.waitForText('form-error', 'entre 1 y 365');

      await submitPlantForm(b, { ...MONSTERA, name: 'N'.repeat(51), water: '7' });
      await b.waitForText('form-error', 'El nombre no puede superar 50 caracteres');
      await b.waitForRowCount(1);
    },
  },
];
