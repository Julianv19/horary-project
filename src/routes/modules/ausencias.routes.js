// =====================================================================
//  ausencias.routes.js — Rutas de incapacidades y ausencias
// =====================================================================
import { Router } from 'express';
import * as ausencia from '../../controllers/ausenciaController.js';

const router = Router();

router.get('/incapacidades', ausencia.index);
router.post('/incapacidades', ausencia.crear);
router.post('/incapacidades/aplicar', ausencia.aplicar);
router.post('/incapacidades/:id/eliminar', ausencia.eliminar);

export default router;
