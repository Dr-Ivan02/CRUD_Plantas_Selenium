const fs = require('fs');
const path = require('path');
const { renderHtml } = require('./report-template');

function prepareResultsDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, 'screenshots'), { recursive: true });
}

function saveScreenshot(dir, id, base64) {
  const relative = `screenshots/${id}.png`;
  fs.writeFileSync(path.join(dir, relative), base64, 'base64');
  return relative;
}

function writeReport(dir, summary, results) {
  fs.writeFileSync(path.join(dir, 'index.html'), renderHtml(summary, results));
  fs.writeFileSync(path.join(dir, 'results.json'), JSON.stringify({ summary, results }, null, 2));
}

module.exports = { prepareResultsDir, saveScreenshot, writeReport };
