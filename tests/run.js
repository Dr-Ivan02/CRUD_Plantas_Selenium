const config = require('./config');
const { buildDriver } = require('./support/driver');
const { startApp } = require('./support/app-server');
const { runScenario } = require('./support/run-scenario');
const { prepareResultsDir, writeReport } = require('./support/reporter');

const scenarios = [
  ...require('./scenarios/hu01-login'),
  ...require('./scenarios/hu02-crear'),
  ...require('./scenarios/hu03-consultar'),
  ...require('./scenarios/hu04-editar'),
  ...require('./scenarios/hu05-eliminar'),
  ...require('./scenarios/hu06-registro'),
  ...require('./scenarios/hu07-regar'),
  ...require('./scenarios/hu08-logout'),
  ...require('./scenarios/hu09-ubicacion'),
  ...require('./scenarios/hu10-riego-hoy'),
];

function printResult(result) {
  const mark = result.status === 'passed' ? '✔' : '✘';
  console.log(`${mark} ${result.id} ${result.title}`);
  if (result.error) console.log(`    ${result.error}`);
}

function summarize(results, app, startedAt) {
  const failed = results.filter((result) => result.status === 'failed').length;
  return {
    total: results.length,
    passed: results.length - failed,
    failed,
    durationMs: Date.now() - startedAt,
    baseUrl: app.baseUrl,
    browser: config.visible ? 'Chrome (visible)' : 'Chrome (headless)',
    date: new Date().toLocaleString('es-DO'),
  };
}

async function main() {
  prepareResultsDir(config.resultsDir);
  const app = await startApp();
  const driver = await buildDriver();
  const startedAt = Date.now();
  const results = [];

  try {
    for (const scenario of scenarios) {
      const result = await runScenario(scenario, driver, app.baseUrl);
      results.push(result);
      printResult(result);
    }
  } finally {
    await driver.quit();
    await app.stop();
  }

  const summary = summarize(results, app, startedAt);
  writeReport(config.resultsDir, summary, results);

  console.log(`\n${summary.passed}/${summary.total} escenarios aprobados · reporte: test-results/index.html`);
  process.exit(summary.failed > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
