const { Router } = require('express');
const users = require('../repositories/users.repository');
const { verifyPassword, hashPassword } = require('../auth/passwords');
const { startSession, endSession, requireApiSession } = require('../auth/session');
const { validateLogin, validateRegister } = require('../middlewares/validate');

const router = Router();

router.post('/login', validateLogin, (req, res) => {
  const { email, password } = req.body;
  const user = users.findByEmail(email);

  // Mismo mensaje para usuario inexistente y contraseña errónea: no revela qué cuentas existen
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
  }

  startSession(res, user);
  res.json({ email: user.email });
});

router.post('/register', validateRegister, (req, res) => {
  const { email, password } = req.body;

  if (users.findByEmail(email)) {
    const message = 'Ya existe una cuenta con ese correo';
    return res.status(409).json({ error: message, details: [message], fields: ['email'] });
  }

  users.create({ email, passwordHash: hashPassword(password) });
  const user = users.findByEmail(email);
  startSession(res, user);
  res.status(201).json({ email: user.email });
});

router.post('/logout', (req, res) => {
  endSession(req, res);
  res.status(204).send();
});

router.get('/me', requireApiSession, (req, res) => {
  res.json(req.user);
});

module.exports = router;
