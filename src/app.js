const path = require('path');
const express = require('express');
const { PUBLIC_DIR } = require('./paths');
const { requireApiSession } = require('./auth/session');
const { notFound, handleErrors } = require('./middlewares/errors');
const pagesRoutes = require('./routes/pages.routes');
const authRoutes = require('./routes/auth.routes');
const plantsRoutes = require('./routes/plants.routes');
const testRoutes = require('./routes/test.routes');

const app = express();

app.use(express.json());
app.use('/assets', express.static(path.join(PUBLIC_DIR, 'assets')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use(pagesRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/plants', requireApiSession, plantsRoutes);

// Borra datos: solo se monta cuando las pruebas lo piden
if (process.env.ENABLE_TEST_API === 'true') {
  app.use('/api/test', testRoutes);
}

app.use(notFound);
app.use(handleErrors);

module.exports = app;
