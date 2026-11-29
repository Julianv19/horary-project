// =====================================================================
//  dashboard.routes.js — Ruta principal del Tablero
// =====================================================================
import { Router } from 'express';
import * as dashboard from '../../controllers/dashboardController.js';

const router = Router();

router.get('/', dashboard.index);

export default router;
