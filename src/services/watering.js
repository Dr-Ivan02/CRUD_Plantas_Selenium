const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_LOCATION = 'General';

const pad = (value) => String(value).padStart(2, '0');

// Fecha local en formato YYYY-MM-DD
function todayIsoDate(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const toUtcMs = (isoDate) => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
};

// Se calcula en UTC para que el horario de verano o la zona horaria no alteren los días
function addDaysIso(isoDate, days) {
  const date = new Date(toUtcMs(isoDate) + days * DAY_MS);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function diffDaysIso(fromIso, toIso) {
  return Math.round((toUtcMs(toIso) - toUtcMs(fromIso)) / DAY_MS);
}

// Una planta nunca regada se considera pendiente desde hoy
function withWateringInfo(plant, today = todayIsoDate()) {
  const lastWatered = plant.last_watered_at ?? null;
  const nextWaterDate = lastWatered ? addDaysIso(lastWatered, plant.water_every_days) : today;
  const daysUntilWater = diffDaysIso(today, nextWaterDate);

  return {
    ...plant,
    location: plant.location || DEFAULT_LOCATION,
    last_watered_at: lastWatered,
    next_water_date: nextWaterDate,
    days_until_water: daysUntilWater,
    needs_water_today: daysUntilWater <= 0,
  };
}

module.exports = { todayIsoDate, addDaysIso, diffDaysIso, withWateringInfo };
