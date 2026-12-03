function notFound(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

// Express identifica un manejador de errores por sus 4 parámetros, aunque `next` no se use
function handleErrors(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = { notFound, handleErrors };
