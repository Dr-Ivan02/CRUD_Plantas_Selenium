const crypto = require('crypto');

const COOKIE_NAME = 'sid';
// HttpOnly: los scripts de la página no pueden leer el identificador
const COOKIE_ATTRIBUTES = 'HttpOnly; SameSite=Lax; Path=/';

// Viven en memoria: basta para una app de práctica y se pierden al reiniciar el servidor
const sessions = new Map();

// Solo hace falta leer una cookie, así que se evita añadir cookie-parser
function readSessionId(req) {
  const cookies = (req.headers.cookie ?? '').split(';');
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === COOKIE_NAME) return value;
  }
  return undefined;
}

function getSession(req) {
  return sessions.get(readSessionId(req));
}

function startSession(res, user) {
  const sid = crypto.randomBytes(24).toString('hex');
  sessions.set(sid, { email: user.email });
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${sid}; ${COOKIE_ATTRIBUTES}`);
}

function endSession(req, res) {
  sessions.delete(readSessionId(req));
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; ${COOKIE_ATTRIBUTES}; Max-Age=0`);
}

function requireApiSession(req, res, next) {
  const session = getSession(req);
  if (!session) {
    return res.status(401).json({ error: 'Sesión no iniciada' });
  }
  req.user = session;
  next();
}

function requirePageSession(req, res, next) {
  return getSession(req) ? next() : res.redirect('/login');
}

module.exports = { getSession, startSession, endSession, requireApiSession, requirePageSession };
