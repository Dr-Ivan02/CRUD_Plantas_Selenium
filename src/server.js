require('dotenv').config();
const { createSchema } = require('./db/schema');
const { seedAdminUser } = require('./db/seed');
const app = require('./app');

const PORT = process.env.PORT || 3000;

createSchema();
seedAdminUser();

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
