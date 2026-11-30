// =====================================================================
//  app.js — Servidor Express de la API JSON (backend del SPA React).
//  Sirve exclusivamente /api (sesión + Postgres). En producción también
//  entrega el SPA ya compilado desde frontend/dist si existe.
// =====================================================================
import express from 'express';
import session from 'express-session';
import cors from 'cors';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { env, isDev } from './config/env.js';
import apiRouter from './routes/api.js';
import { cargarCuenta } from './middleware/auth.js';
import { securityHeaders } from './middleware/security.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// Detrás del proxy de Render: necesario para cookies "secure".
app.set('trust proxy', 1);

// --- Middlewares base ---
app.use(securityHeaders);
app.use(express.json());

// CORS con credenciales cuando el frontend vive en otro origen (Cloudflare Pages).
if (env.corsOrigin) {
  app.use(cors({ origin: env.corsOrigin.split(',').map((s) => s.trim()), credentials: true }));
}

// --- Sesión + carga de la cuenta autenticada ---
// Cross-origin (Cloudflare → Render) exige SameSite=None; Secure.
const crossOrigin = !!env.corsOrigin;
app.use(session({
  secret: env.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: crossOrigin ? 'none' : 'lax',
    secure: crossOrigin || !isDev,
    maxAge: 1000 * 60 * 60 * 8,
  },
}));
app.use(cargarCuenta);

// --- API JSON (único punto de entrada para el frontend) ---
app.use('/api', apiRouter);

// --- 404 para rutas de API inexistentes ---
app.use('/api', (req, res) => {
  res.status(404).json({ error: `Ruta ${req.originalUrl} no encontrada.` });
});

// --- SPA compilado (solo si existe el build): sirve estáticos y hace
//     fallback a index.html para el enrutado del lado del cliente. ---
const distDir = resolve(__dirname, '../../frontend/dist');
if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(resolve(distDir, 'index.html')));
}

// --- Manejo de errores ---
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err);
  res.status(500).json({ error: isDev ? err.message : 'Ocurrió un error interno.' });
});

app.listen(env.port, () => {
  console.log(`🚀 API FRISBY en http://localhost:${env.port}  (${env.nodeEnv})`);
});

export default app;
