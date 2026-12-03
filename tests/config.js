const path = require('path');

const args = new Set(process.argv.slice(2));
const option = (name) => process.argv.slice(2).find((arg) => arg.startsWith(`--${name}=`))?.split('=')[1];

module.exports = {
  baseUrl: process.env.BASE_URL || option('base-url') || null,
  visible: args.has('--visible'),
  stepDelayMs: Number(option('slow') ?? process.env.STEP_DELAY_MS ?? 0),
  timeoutMs: 6000,
  resultsDir: path.join(__dirname, '..', 'test-results'),
  chromeBinary: process.env.CHROME_BINARY,
  chromedriverPath: process.env.CHROMEDRIVER_PATH,
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@plantas.test',
    password: process.env.ADMIN_PASSWORD || 'Plantas2026!',
  },
};
