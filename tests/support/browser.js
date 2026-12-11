const { By, until, error } = require('selenium-webdriver');
const config = require('../config');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// La tabla se vuelve a dibujar tras cada cambio: una referencia obsoleta se reintenta, no es un fallo
async function ignoreStale(action) {
  try {
    return await action();
  } catch (err) {
    if (err instanceof error.StaleElementReferenceError) return false;
    throw err;
  }
}

class Browser {
  constructor(driver, baseUrl) {
    this.driver = driver;
    this.baseUrl = baseUrl;
    this.steps = [];
  }

  locator(testId) {
    return By.css(`[data-testid="${testId}"]`);
  }

  async record(description) {
    this.steps.push(description);
    // Pausa opcional (--slow) para que el video sea fácil de seguir
    if (config.stepDelayMs > 0) {
      await sleep(config.stepDelayMs);
    }
  }

  // Si se agota el tiempo, el error incluye el último valor leído: el reporte dice qué se vio
  async waitFor(read, isDone, describeFailure) {
    let last;
    try {
      await this.driver.wait(
        () =>
          ignoreStale(async () => {
            last = await read();
            return isDone(last);
          }),
        config.timeoutMs
      );
    } catch {
      throw new Error(describeFailure(last));
    }
  }

  async findVisible(testId) {
    const [element] = await this.driver.findElements(this.locator(testId));
    return element && (await element.isDisplayed()) ? element : null;
  }

  async open(urlPath) {
    await this.driver.get(`${this.baseUrl}${urlPath}`);
    await this.record(`Abrir ${urlPath}`);
  }

  async waitVisible(testId) {
    return this.driver.wait(
      () => ignoreStale(() => this.findVisible(testId).then((element) => element ?? false)),
      config.timeoutMs,
      `No apareció ${testId}`
    );
  }

  async waitHidden(testId) {
    const element = await this.driver.findElement(this.locator(testId));
    await this.driver.wait(until.elementIsNotVisible(element), config.timeoutMs);
  }

  async type(testId, value) {
    const element = await this.waitVisible(testId);
    await element.clear();
    await element.sendKeys(value);
    const shown = testId.includes('password') ? '••••••••' : value;
    await this.record(`Escribir "${shown}" en ${testId}`);
  }

  async click(testId) {
    const element = await this.waitVisible(testId);
    await element.click();
    await this.record(`Clic en ${testId}`);
  }

  async select(testId, value) {
    const element = await this.waitVisible(testId);
    await ignoreStale(async () => {
      const option = await element.findElement(By.css(`option[value="${value}"]`));
      await option.click();
      return true;
    });
    await this.record(`Seleccionar "${value || 'todas'}" en ${testId}`);
  }

  // Llama a la API desde la propia página para reutilizar la sesión abierta; devuelve el código HTTP
  async apiStatus(method, apiPath) {
    const status = await this.driver.executeAsyncScript(
      (verb, target, done) => {
        fetch(target, { method: verb })
          .then((response) => done(response.status))
          .catch(() => done(0));
      },
      method,
      apiPath
    );
    await this.record(`Llamar ${method} ${apiPath} (HTTP ${status})`);
    return status;
  }

  async text(testId) {
    return this.driver.wait(
      () => ignoreStale(async () => (await (await this.waitVisible(testId)).getText()) ?? false),
      config.timeoutMs
    );
  }

  async attribute(testId, name) {
    return (await this.waitVisible(testId)).getAttribute(name);
  }

  async isDisplayed(testId) {
    return (await this.findVisible(testId)) !== null;
  }

  async waitForText(testId, expected) {
    await this.waitFor(
      async () => (await this.findVisible(testId))?.getText(),
      (text) => text !== undefined && text.includes(expected),
      (last) => `Se esperaba "${expected}" en ${testId} y se encontró "${last ?? ''}"`
    );
  }

  async plantRows() {
    return this.driver.findElements(By.css('[data-testid^="plant-row-"]'));
  }

  async waitForRowCount(expected) {
    await this.waitFor(
      async () => (await this.plantRows()).length,
      (count) => count === expected,
      (last) => `Se esperaban ${expected} filas en la tabla y hay ${last}`
    );
  }

  async currentPath() {
    return new URL(await this.driver.getCurrentUrl()).pathname;
  }

  async waitForPath(expectedPath) {
    await this.waitFor(
      () => this.currentPath(),
      (path) => path === expectedPath,
      (last) => `Se esperaba la ruta ${expectedPath} y el navegador está en ${last}`
    );
  }

  async screenshot() {
    return this.driver.takeScreenshot();
  }

  async clearSession() {
    // Hace falta estar en el dominio de la app para poder borrar sus cookies
    await this.driver.get(`${this.baseUrl}/health`);
    await this.driver.manage().deleteAllCookies();
  }
}

module.exports = { Browser };
