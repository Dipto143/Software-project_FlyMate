export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function isValidPassword(password) {
  return typeof password === 'string' && /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/.test(password);
}

export function deriveDurationMinutes(departureAt, arrivalAt) {
  const dep = new Date(departureAt).getTime();
  const arr = new Date(arrivalAt).getTime();
  if (Number.isNaN(dep) || Number.isNaN(arr)) return 0;
  return Math.round((arr - dep) / 60000);
}

export function isDateWithinRange(date, startDate, endDate) {
  return date >= startDate && date <= endDate;
}

export function normalizeCurrency(value) {
  return typeof value === 'string' ? value.trim().toUpperCase() : value;
}

export function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
