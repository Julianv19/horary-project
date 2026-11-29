// =====================================================================
//  descansos.routes.js — Rutas de solicitudes de descanso
// =====================================================================
import { Router } from 'express';
import * as descanso from '../../controllers/descansoController.js';

const router = Router();

router.get('/descansos', descanso.index);
router.post('/descansos', descanso.crear);
router.post('/descansos/:id/estado', descanso.cambiarEstado);
router.post('/descansos/:id/eliminar', descanso.eliminar);

export default router;
