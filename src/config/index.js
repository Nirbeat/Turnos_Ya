import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

function durationToMs(value, fallbackMs) {
  if (typeof value === 'number') {
    return value * 1000;
  }

  const match = /^(\d+)\s*([smhd])$/i.exec(String(value || '').trim());
  if (!match) {
    return fallbackMs;
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000
  };

  return amount * multipliers[unit];
}

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '24h';

const config = {
  appName: 'TurnosYa',
  env: nodeEnv,
  isProduction: nodeEnv === 'production',
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/turnosya',
  timezone: process.env.TZ || 'America/Argentina/Buenos_Aires',
  businessTzOffset: process.env.BUSINESS_TZ_OFFSET || '-03:00',
  turnPrice: Number(process.env.TURN_PRICE) || 10000,
  retiredAge: Number(process.env.RETIRED_AGE) || 65,
  retiredDiscount: Number(process.env.RETIRED_DISCOUNT) || 0.3,
  cancellationHours: Number(process.env.CANCELLATION_HOURS) || 24,
  slot: {
    daysAhead: 7,
    startMinutes: 9 * 60,
    endMinutes: 17 * 60,
    intervalMinutes: 30
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-turnosya-cambiar-en-produccion',
    expiresIn: jwtExpiresIn,
    cookieName: process.env.AUTH_COOKIE_NAME || 'token',
    cookieMaxAgeMs: durationToMs(jwtExpiresIn, 24 * 60 * 60 * 1000)
  }
};

if (config.isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET es obligatorio en produccion.');
}

export default config;
