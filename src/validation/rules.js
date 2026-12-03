const DEFAULT_WATER_EVERY_DAYS = 7;

const LIMITS = {
  textMax: 50,
  waterMin: 1,
  waterMax: 365,
  emailMax: 100,
  passwordMax: 64,
};

// El género de "obligatorio/a" cambia según el campo, por eso va junto al nombre
const FIELDS = {
  name: { subject: 'El nombre', mandatory: 'obligatorio' },
  species: { subject: 'La especie', mandatory: 'obligatoria' },
  email: { subject: 'El correo', mandatory: 'obligatorio' },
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

module.exports = {
  DEFAULT_WATER_EVERY_DAYS,
  LIMITS,
  FIELDS,
  checkRequiredText,
  checkWaterDays,
  checkPassword,
};
