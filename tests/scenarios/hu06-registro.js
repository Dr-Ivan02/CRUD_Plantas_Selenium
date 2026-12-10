const assert = require('node:assert/strict');
const config = require('../config');
const { login, fillRegisterForm } = require('../support/flows');

const NEW_USER = { email: 'nueva.usuaria@plantas.test', password: 'Hojas2026!' };

async function openRegister(b) {
  await b.open('/register');
  await b.waitVisible('register-title');
}

module.exports = [
  {
    id: 'TC-17',
    story: 'HU-06',
    type: 'feliz',
    title: 'Registra una cuenta nueva y entra directo al inventario',
    run: async ({ browser: b }) => {
      await openRegister(b);
      await fillRegisterForm(b, NEW_USER);
      await b.click('register-submit');

      await b.waitForPath('/plantas');
      await b.waitVisible('app-title');
      await b.waitForText('user-email', NEW_USER.email);
    },
  },
  {
    id: 'TC-18',
    story: 'HU-06',
    type: 'negativa',
    title: 'Rechaza un correo ya registrado y contraseñas que no coinciden',
    run: async ({ browser: b }) => {
      await openRegister(b);
      await fillRegisterForm(b, { email: config.admin.email, password: NEW_USER.password });
      await b.click('register-submit');
      await b.waitForText('register-error', 'Ya existe una cuenta con ese correo');
      assert.equal(await b.currentPath(), '/register');

      await fillRegisterForm(b, {
        email: NEW_USER.email,
        password: NEW_USER.password,
        confirmPassword: 'OtraClave2026!',
      });
      await b.click('register-submit');
      await b.waitForText('register-error', 'Las contraseñas no coinciden');
      assert.equal(await b.attribute('register-confirm-password', 'aria-invalid'), 'true');
      assert.equal(await b.currentPath(), '/register');
    },
  },
  {
    id: 'TC-19',
    story: 'HU-06',
    type: 'limites',
    title: 'Contraseña de 7 caracteres se rechaza y de 8 se acepta',
    run: async ({ browser: b }) => {
      await openRegister(b);
      await fillRegisterForm(b, { email: NEW_USER.email, password: 'Abcde12' });
      await b.click('register-submit');
      await b.waitForText('register-error', 'al menos 8 caracteres');
      assert.equal(await b.currentPath(), '/register');

      await fillRegisterForm(b, { email: NEW_USER.email, password: 'Abcde123' });
      await b.click('register-submit');
      await b.waitForPath('/plantas');
      await b.waitForText('user-email', NEW_USER.email);
    },
  },
];
