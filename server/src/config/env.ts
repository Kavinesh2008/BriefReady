import dotenv from 'dotenv';
import path from 'node:path';

// Load server/.env first, falling back to root .env if needed
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

interface EnvConfig {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
  mongoUri: string;
  clientOrigins: string[];
  appName: string;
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

export const env: EnvConfig = {
  nodeEnv,
  port,
  mongoUri: process.env.MONGODB_URI?.trim() ?? '',
  clientOrigins,
  appName: process.env.APP_NAME?.trim() || 'BriefReady API',
};
