const assert = require('node:assert/strict');
const config = require('../config');
const { login } = require('../support/flows');

module.exports = [
  {
    id: 'TC-23',
    story: 'HU-08',
    type: 'feliz',
    title: 'Cierra la sesión y vuelve a la pantalla de inicio de sesión',
    run: async ({ browser: b }) => {
      await login(b);

      await b.click('logout-button');

      await b.waitForPath('/login');
      await b.waitVisible('login-title');
    },
  },
  {
    id: 'TC-24',
    story: 'HU-08',
    type: 'negativa',
    title: 'Después de cerrar sesión no se puede entrar a /plantas',
    run: async ({ browser: b }) => {
      await login(b);
      await b.click('logout-button');
      await b.waitForPath('/login');

      await b.open('/plantas');

      await b.waitForPath('/login');
      assert.equal(await b.apiStatus('GET', '/api/plants'), 401);
    },
  },
  {
    id: 'TC-25',
    story: 'HU-08',
    type: 'limites',
    title: 'Se puede iniciar sesión de nuevo justo después de cerrarla',
    run: async ({ browser: b }) => {
      await login(b);
      await b.click('logout-button');
      await b.waitForPath('/login');

      await login(b);

      assert.equal(await b.text('user-email'), config.admin.email);
    },
  },
];
