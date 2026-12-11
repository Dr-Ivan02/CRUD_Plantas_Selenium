const config = require('../config');
const { Browser } = require('./browser');
const { resetData } = require('./app-server');
const { saveScreenshot } = require('./reporter');

async function runScenario(scenario, driver, baseUrl) {
  const browser = new Browser(driver, baseUrl);
  const startedAt = Date.now();
  let error = null;

  try {
    // Un seed en forma de función se evalúa al ejecutar: así las fechas relativas a "hoy" no caducan
    const seed = typeof scenario.seed === 'function' ? scenario.seed() : scenario.seed;
    await resetData(baseUrl, seed);
    await browser.clearSession();
    await scenario.run({ browser });
  } catch (caught) {
    error = caught.message;
  }

  // La captura se toma siempre, también si falla, para ver el estado final
  const screenshot = saveScreenshot(config.resultsDir, scenario.id, await browser.screenshot());
  return {
    id: scenario.id,
    story: scenario.story,
    type: scenario.type,
    title: scenario.title,
    status: error ? 'failed' : 'passed',
    error,
    durationMs: Date.now() - startedAt,
    steps: browser.steps,
    screenshot,
  };
}

module.exports = { runScenario };
