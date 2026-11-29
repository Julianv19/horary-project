// =====================================================================
//  sugerencias.routes.js — Rutas de sugerencias operativas
// =====================================================================
import { Router } from 'express';
import * as sugerencia from '../../controllers/sugerenciaController.js';

const router = Router();

router.get('/sugerencias', sugerencia.index);
router.post('/sugerencias', sugerencia.crear);
router.post('/sugerencias/:id/toggle', sugerencia.toggle);
router.post('/sugerencias/:id/eliminar', sugerencia.eliminar);

export default router;
