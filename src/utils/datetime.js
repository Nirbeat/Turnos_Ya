import config from '../config/index.js';

function pad(value) {
  return String(value).padStart(2, '0');
}

function todayInTimeZone(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: config.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);

  const getPart = (type) => parts.find((part) => part.type === type).value;
  return `${getPart('year')}-${getPart('month')}-${getPart('day')}`;
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function addDays(fecha, days) {
  const [year, month, day] = fecha.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

function buildStartsAt(fecha, hora) {
  return new Date(`${fecha}T${hora}:00${config.businessTzOffset}`);
}

function hoursUntil(startsAt, now = new Date()) {
  return (new Date(startsAt).getTime() - now.getTime()) / (60 * 60 * 1000);
}

function minutesToTime(minutes) {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

function formatLongDate(value) {
  if (!value) {
    return '';
  }

  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(value))
    ? new Date(`${value}T12:00:00${config.businessTzOffset}`)
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  const formatted = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: config.timezone
  }).format(date);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function formatDateTime(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: config.timezone
  }).format(date);
}

export {
  todayInTimeZone,
  isValidDateString,
  addDays,
  buildStartsAt,
  hoursUntil,
  minutesToTime,
  formatLongDate,
  formatDateTime
};
