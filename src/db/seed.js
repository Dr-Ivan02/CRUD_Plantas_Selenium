const users = require('../repositories/users.repository');
const { hashPassword } = require('../auth/passwords');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@plantas.test';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Plantas2026!';

function seedAdminUser() {
  if (!users.findByEmail(ADMIN_EMAIL)) {
    users.create({ email: ADMIN_EMAIL, passwordHash: hashPassword(ADMIN_PASSWORD) });
  }
}

module.exports = { seedAdminUser, ADMIN_EMAIL, ADMIN_PASSWORD };
