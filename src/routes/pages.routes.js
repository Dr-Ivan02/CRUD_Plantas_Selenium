const path = require('path');
const { Router } = require('express');
const { PUBLIC_DIR } = require('../paths');
const { getSession, requirePageSession } = require('../auth/session');

const router = Router();

router.get('/', (req, res) => {
  res.redirect(getSession(req) ? '/plantas' : '/login');
});

router.get('/login', (req, res) => {
  if (getSession(req)) {
    return res.redirect('/plantas');
  }
  res.sendFile(path.join(PUBLIC_DIR, 'login.html'));
});

router.get('/register', (req, res) => {
  if (getSession(req)) {
    return res.redirect('/plantas');
  }
  res.sendFile(path.join(PUBLIC_DIR, 'register.html'));
});

router.get('/plantas', requirePageSession, (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'plantas.html'));
});

module.exports = router;
