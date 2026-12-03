const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const config = require('../config');

function buildDriver() {
  const options = new chrome.Options().addArguments('--window-size=1280,900', '--disable-gpu');

  if (!config.visible) {
    options.addArguments('--headless=new');
  }
  if (config.chromeBinary) {
    options.setChromeBinaryPath(config.chromeBinary);
    options.addArguments('--no-sandbox', '--disable-dev-shm-usage');
  }

  const builder = new Builder().forBrowser('chrome').setChromeOptions(options);
  if (config.chromedriverPath) {
    // El driver puede ser de otra versión menor que el navegador
    builder.setChromeService(
      new chrome.ServiceBuilder(config.chromedriverPath).addArguments('--disable-build-check')
    );
  }
  return builder.build();
}

module.exports = { buildDriver };
