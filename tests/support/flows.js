const config = require('../config');

async function login(browser, credentials = config.admin) {
  await browser.open('/login');
  await browser.type('login-email', credentials.email);
  await browser.type('login-password', credentials.password);
  await browser.click('login-submit');
  await browser.waitForPath('/plantas');
  await browser.waitVisible('app-title');
  await browser.waitForText('user-email', '@');
  await browser.waitHidden('loading-state');
}

async function fillPlantForm(browser, { name, species, water, location }) {
  await browser.type('plant-name', name);
  await browser.type('plant-species', species);
  await browser.type('plant-water', water);
  if (location !== undefined) await browser.type('plant-location', location);
}

async function submitPlantForm(browser, plant) {
  await fillPlantForm(browser, plant);
  await browser.click('save-button');
}

async function fillRegisterForm(browser, { email, password, confirmPassword = password }) {
  await browser.type('register-email', email);
  await browser.type('register-password', password);
  await browser.type('register-confirm-password', confirmPassword);
}

module.exports = { login, fillPlantForm, submitPlantForm, fillRegisterForm };
