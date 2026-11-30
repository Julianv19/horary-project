// Carga y centraliza las variables de entorno desde .env
import { config as loadEnv } from 'dotenv';

loadEnv();

export const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL, // Postgres (Neon). Requerido.
  sessionSecret: process.env.SESSION_SECRET || 'dev-secret',
  corsOrigin: process.env.CORS_ORIGIN, // origen del frontend (Cloudflare Pages) en producción
};

export const isDev = env.nodeEnv !== 'production';
