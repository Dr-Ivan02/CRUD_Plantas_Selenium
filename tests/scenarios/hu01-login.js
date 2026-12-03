const assert = require('node:assert/strict');
const config = require('../config');
const { login } = require('../support/flows');

const EMAIL_SUFFIX = '@plantas.test';
const emailOfLength = (length) => 'a'.repeat(length - EMAIL_SUFFIX.length) + EMAIL_SUFFIX;

async function submitCredentials(b, email, password) {
  await b.open('/login');
  await b.type('login-email', email);
  await b.type('login-password', password);
  await b.click('login-submit');
}

module.exports = [
  {
    id: 'TC-01',
    story: 'HU-01',
    type: 'feliz',
    title: 'Inicia sesión con credenciales válidas',
    run: async ({ browser: b }) => {
      await login(b);
      assert.equal(await b.text('user-email'), config.admin.email);
    },
  },
  {
    id: 'TC-02',
    story: 'HU-01',
    type: 'negativa',
    title: 'Rechaza una contraseña incorrecta',
    run: async ({ browser: b }) => {
      await submitCredentials(b, config.admin.email, 'ClaveEquivocada1');
      await b.waitForText('login-error', 'Correo o contraseña incorrectos');
      assert.equal(await b.currentPath(), '/login');
    },
  },
  {
    id: 'TC-03',
    story: 'HU-01',
    type: 'negativa',
    title: 'Redirige al login al entrar a /plantas sin sesión',
    run: async ({ browser: b }) => {
      await b.open('/plantas');
      await b.waitForPath('/login');
      await b.waitVisible('login-title');
    },
  },
  {
    id: 'TC-04',
    story: 'HU-01',
    type: 'limites',
    title: 'Correo de 100 caracteres pasa la validación y de 101 se rechaza',
    run: async ({ browser: b }) => {
      await submitCredentials(b, emailOfLength(100), 'cualquiera');
      await b.waitForText('login-error', 'Correo o contraseña incorrectos');

      await b.type('login-email', emailOfLength(101));
      await b.click('login-submit');
      await b.waitForText('login-error', 'El correo no puede superar 100 caracteres');
    },
  },
];
