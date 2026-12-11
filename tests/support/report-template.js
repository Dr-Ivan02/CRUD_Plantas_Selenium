const TYPE_LABELS = {
  feliz: 'Camino feliz',
  negativa: 'Prueba negativa',
  limites: 'Prueba de límites',
};

const STORY_TITLES = {
  'HU-01': 'Iniciar sesión',
  'HU-02': 'Registrar una planta',
  'HU-03': 'Consultar y buscar plantas',
  'HU-04': 'Editar una planta',
  'HU-05': 'Eliminar una planta',
  'HU-06': 'Registrar una cuenta de usuario',
  'HU-07': 'Marcar una planta como regada hoy',
  'HU-08': 'Cerrar sesión',
  'HU-09': 'Asignar ubicación a una planta',
  'HU-10': 'Ver plantas que necesitan riego hoy',
};

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function renderResult(result) {
  const passed = result.status === 'passed';
  const steps = result.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('');
  const error = passed ? '' : `<pre class="error">${escapeHtml(result.error)}</pre>`;

  return `
    <tr class="${passed ? 'ok' : 'ko'}">
      <td><strong>${result.id}</strong></td>
      <td>${escapeHtml(result.title)}
        <details><summary>Ver pasos (${result.steps.length})</summary><ol>${steps}</ol>${error}</details>
      </td>
      <td><span class="badge ${result.type}">${TYPE_LABELS[result.type]}</span></td>
      <td><span class="status">${passed ? 'APROBADA' : 'FALLIDA'}</span></td>
      <td>${(result.durationMs / 1000).toFixed(2)} s</td>
      <td><a href="${result.screenshot}" target="_blank"><img src="${result.screenshot}" alt="Captura de ${result.id}"></a></td>
    </tr>`;
}

function renderStory(storyId, results) {
  return `
    <h2>${storyId} · ${STORY_TITLES[storyId] ?? ''}</h2>
    <table>
      <thead><tr><th>ID</th><th>Escenario</th><th>Tipo</th><th>Resultado</th><th>Duración</th><th>Captura</th></tr></thead>
      <tbody>${results.map(renderResult).join('')}</tbody>
    </table>`;
}

function renderHtml(summary, results) {
  const stories = [...new Set(results.map((result) => result.story))];
  const body = stories
    .map((story) => renderStory(story, results.filter((result) => result.story === story)))
    .join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Reporte de pruebas · LeafLog</title>
<style>
  body { font-family: "Segoe UI", system-ui, sans-serif; margin: 0; background: #f5f8f5; color: #1f2a24; }
  header { background: #2f6b3f; color: #fff; padding: 28px 40px; }
  header h1 { margin: 0 0 6px; }
  header p { margin: 0; opacity: .85; }
  main { max-width: 1150px; margin: 0 auto; padding: 24px 40px 60px; }
  .cards { display: flex; gap: 16px; margin: 8px 0 28px; }
  .card { flex: 1; background: #fff; border: 1px solid #d9e3dc; border-radius: 12px; padding: 18px; text-align: center; }
  .card strong { display: block; font-size: 2rem; }
  .card.pass strong { color: #2f6b3f; }
  .card.fail strong { color: #b3382c; }
  h2 { margin: 32px 0 10px; font-size: 1.15rem; color: #2f6b3f; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #d9e3dc; border-radius: 12px; overflow: hidden; }
  th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #e6eee8; vertical-align: top; font-size: .92rem; }
  th { background: #eef5ef; font-size: .78rem; text-transform: uppercase; letter-spacing: .04em; color: #5d6b63; }
  img { width: 140px; border: 1px solid #d9e3dc; border-radius: 6px; }
  .badge { padding: 3px 9px; border-radius: 99px; font-size: .78rem; font-weight: 600; white-space: nowrap; }
  .badge.feliz { background: #e3f3e6; color: #2f6b3f; }
  .badge.negativa { background: #fdeceb; color: #b3382c; }
  .badge.limites { background: #fff3d6; color: #8a6100; }
  tr.ok .status { color: #2f6b3f; font-weight: 700; }
  tr.ko .status { color: #b3382c; font-weight: 700; }
  details { margin-top: 6px; color: #5d6b63; }
  ol { margin: 6px 0 0; padding-left: 20px; }
  .error { background: #fbeceb; color: #b3382c; padding: 8px; border-radius: 6px; white-space: pre-wrap; }
</style>
</head>
<body>
<header>
  <h1>Reporte de pruebas automatizadas · LeafLog</h1>
  <p>Selenium WebDriver (JavaScript) · ${escapeHtml(summary.browser)} · ${escapeHtml(summary.baseUrl)} · ${escapeHtml(summary.date)}</p>
</header>
<main>
  <div class="cards">
    <div class="card"><strong>${summary.total}</strong>Escenarios</div>
    <div class="card pass"><strong>${summary.passed}</strong>Aprobados</div>
    <div class="card fail"><strong>${summary.failed}</strong>Fallidos</div>
    <div class="card"><strong>${(summary.durationMs / 1000).toFixed(1)} s</strong>Duración total</div>
  </div>
  ${body}
</main>
</body>
</html>`;
}

module.exports = { renderHtml };
