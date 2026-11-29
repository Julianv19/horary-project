// =====================================================================
//  auth.routes.js — Rutas de autenticación pública y salud
// =====================================================================
import { Router } from 'express';
import * as auth from '../../controllers/authController.js';

const router = Router();

router.get('/login', auth.loginForm);
router.post('/login', auth.login);
router.get('/logout', auth.logout);
router.get('/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

export default router;
