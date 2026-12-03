const config = require('../config');

async function startApp() {
  if (config.baseUrl) {
    return { baseUrl: config.baseUrl, stop: async () => {} };
  }

  // Deben fijarse antes de importar la app: database.js y app.js leen estas variables al cargarse
  process.env.DB_PATH = ':memory:';
  process.env.ENABLE_TEST_API = 'true';
  require('../../src/db/schema').createSchema();
  require('../../src/db/seed').seedAdminUser();

  const server = await new Promise((resolve) => {
    const listening = require('../../src/app').listen(0, () => resolve(listening));
  });
  return {
    baseUrl: `http://localhost:${server.address().port}`,
    stop: () => new Promise((resolve) => server.close(resolve)),
  };
}

async function resetData(baseUrl, plants = []) {
  const response = await fetch(`${baseUrl}/api/test/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plants }),
  });
  if (!response.ok) {
    throw new Error(
      `No se pudo reiniciar los datos de prueba (HTTP ${response.status}). ¿Está activo ENABLE_TEST_API?`
    );
  }
}

module.exports = { startApp, resetData };
