const {
  DEFAULT_WATER_EVERY_DAYS,
  DEFAULT_LOCATION,
  LIMITS,
  FIELDS,
  checkRequiredText,
  checkWaterDays,
  checkPassword,
  checkLocation,
  checkRegisterEmail,
  checkRegisterPassword,
  checkConfirmPassword,
} = require('../validation/rules');

// `fields` permite a la pantalla marcar exactamente qué campo corregir
function rejectIfInvalid(res, problems) {
  const failed = Object.entries(problems).filter(([, message]) => message !== null);
  if (failed.length === 0) return false;

  res.status(400).json({
    error: 'Datos inválidos',
    details: failed.map(([, message]) => message),
    fields: failed.map(([field]) => field),
  });
  return true;
}

function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'El id debe ser un entero positivo' });
  }
  next();
}

function validatePlant(req, res, next) {
  const {
    name,
    species,
    water_every_days = DEFAULT_WATER_EVERY_DAYS,
    location = DEFAULT_LOCATION,
  } = req.body;

  const rejected = rejectIfInvalid(res, {
    name: checkRequiredText(name, FIELDS.name, LIMITS.textMax),
    species: checkRequiredText(species, FIELDS.species, LIMITS.textMax),
    water_every_days: checkWaterDays(water_every_days),
    location: checkLocation(location),
  });
  if (rejected) return;

  req.body = {
    name: name.trim(),
    species: species.trim(),
    water_every_days,
    location: location.trim() === '' ? DEFAULT_LOCATION : location.trim(),
  };
  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;

  const rejected = rejectIfInvalid(res, {
    email: checkRequiredText(email, FIELDS.email, LIMITS.emailMax),
    password: checkPassword(password),
  });
  if (rejected) return;

  // En minúsculas para coincidir con el correo guardado
  req.body = { email: email.trim().toLowerCase(), password };
  next();
}

function validateRegister(req, res, next) {
  const { email, password, confirmPassword } = req.body;

  const rejected = rejectIfInvalid(res, {
    email: checkRegisterEmail(email),
    password: checkRegisterPassword(password),
    confirmPassword: checkConfirmPassword(password, confirmPassword),
  });
  if (rejected) return;

  req.body = { email: email.trim().toLowerCase(), password };
  next();
}

module.exports = { validateId, validatePlant, validateLogin, validateRegister };
