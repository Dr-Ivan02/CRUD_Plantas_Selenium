const DEFAULT_WATER_EVERY_DAYS = 7;
const DEFAULT_LOCATION = 'General';

const LIMITS = {
  textMax: 50,
  waterMin: 1,
  waterMax: 365,
  emailMax: 100,
  passwordMax: 64,
  passwordMin: 8,
  locationMax: 40,
};

// El género de "obligatorio/a" cambia según el campo, por eso va junto al nombre
const FIELDS = {
  name: { subject: 'El nombre', mandatory: 'obligatorio' },
  species: { subject: 'La especie', mandatory: 'obligatoria' },
  email: { subject: 'El correo', mandatory: 'obligatorio' },
  location: { subject: 'La ubicación', mandatory: 'obligatoria' },
};

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

// Las comprobaciones devuelven el mensaje de error, o `null` si el valor es válido

function checkRequiredText(value, field, max) {
  if (!isNonEmptyString(value)) return `${field.subject} es ${field.mandatory}`;
  if (value.trim().length > max) return `${field.subject} no puede superar ${max} caracteres`;
  return null;
}

function checkWaterDays(value) {
  const isValid =
    Number.isSafeInteger(value) && value >= LIMITS.waterMin && value <= LIMITS.waterMax;
  return isValid
    ? null
    : `Los días entre riegos deben ser un entero entre ${LIMITS.waterMin} y ${LIMITS.waterMax}`;
}

// La contraseña no se recorta: los espacios forman parte de ella
function checkPassword(value) {
  if (typeof value !== 'string' || value === '') return 'La contraseña es obligatoria';
  if (value.length > LIMITS.passwordMax) {
    return `La contraseña no puede superar ${LIMITS.passwordMax} caracteres`;
  }
  return null;
}

// La ubicación es opcional: vacía se reemplaza por la ubicación por defecto
function checkLocation(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') return 'La ubicación debe ser texto';
  if (value.trim().length > LIMITS.locationMax) {
    return `La ubicación no puede superar ${LIMITS.locationMax} caracteres`;
  }
  return null;
}

// Solo el registro exige formato de correo: el inicio de sesión conserva sus reglas
function checkRegisterEmail(value) {
  const required = checkRequiredText(value, FIELDS.email, LIMITS.emailMax);
  if (required) return required;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? null : 'El correo no tiene un formato válido';
}

function checkRegisterPassword(value) {
  const base = checkPassword(value);
  if (base) return base;
  return value.length < LIMITS.passwordMin
    ? `La contraseña debe tener al menos ${LIMITS.passwordMin} caracteres`
    : null;
}

function checkConfirmPassword(password, confirmPassword) {
  return password === confirmPassword ? null : 'Las contraseñas no coinciden';
}

module.exports = {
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
};
