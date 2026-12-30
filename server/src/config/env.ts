import dotenv from 'dotenv';
import path from 'node:path';

// Load server/.env first, falling back to root .env if needed
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export type CookieSameSite = 'strict' | 'lax' | 'none';

interface EnvConfig {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
  mongoUri: string;
  clientOrigins: string[];
  appName: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  cookieName: string;
  cookieSecure: boolean;
  cookieSameSite: CookieSameSite;
}

const rawNodeEnv = process.env.NODE_ENV ?? 'development';
const nodeEnv: EnvConfig['nodeEnv'] =
  rawNodeEnv === 'production' || rawNodeEnv === 'test' ? rawNodeEnv : 'development';

const parsedPort = Number(process.env.PORT ?? 5000);
const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 5000;

const rawOrigins = process.env.CLIENT_URL ?? 'http://localhost:5173';
const clientOrigins = rawOrigins
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const rawSameSite = (process.env.COOKIE_SAME_SITE ?? 'lax').trim().toLowerCase();
const cookieSameSite: CookieSameSite =
  rawSameSite === 'strict' || rawSameSite === 'none' ? rawSameSite : 'lax';

const rawCookieSecure = process.env.COOKIE_SECURE?.trim().toLowerCase();
const cookieSecure =
  rawCookieSecure === 'true'
    ? true
    : rawCookieSecure === 'false'
      ? false
      : nodeEnv === 'production';

export const env: EnvConfig = {
  nodeEnv,
  port,
  mongoUri: process.env.MONGODB_URI?.trim() ?? '',
  clientOrigins,
  appName: process.env.APP_NAME?.trim() || 'BriefReady API',
  jwtSecret: process.env.JWT_SECRET?.trim() ?? '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '7d',
  cookieName: process.env.COOKIE_NAME?.trim() || 'briefready_token',
  cookieSecure,
  cookieSameSite,
};
