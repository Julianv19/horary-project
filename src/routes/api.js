// =====================================================================
//  api.js — Router de la API JSON que consume el frontend React (SPA)
// =====================================================================
import { Router } from 'express';
import * as authApi from '../controllers/api/authApiController.js';
import * as dashboardApi from '../controllers/api/dashboardApiController.js';

// Exige sesión iniciada; responde 401 JSON (no redirige como el EJS).
function requireAuth(req, res, next) {
  if (!req.cuenta) return res.status(401).json({ error: 'No autenticado.' });
  next();
}

const api = Router();

// --- Autenticación ---
api.post('/auth/login', authApi.login);
api.get('/auth/me', authApi.me);
api.post('/auth/logout', authApi.logout);

// --- Tablero ---
api.get('/dashboard', requireAuth, dashboardApi.index);

export default api;
