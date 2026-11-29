// =====================================================================
//  dominicales.routes.js — Rutas de descansos dominicales
// =====================================================================
import { Router } from 'express';
import * as dominical from '../../controllers/dominicalController.js';

const router = Router();

router.get('/dominicales', dominical.index);

export default router;
