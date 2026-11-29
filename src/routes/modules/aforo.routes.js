// =====================================================================
//  aforo.routes.js — Rutas del motor de aforo y programación semanal
// =====================================================================
import { Router } from 'express';
import * as aforo from '../../controllers/aforoController.js';

const router = Router();

router.get('/aforo', aforo.index);
router.post('/aforo/generar', aforo.generar);
router.get('/aforo/ver', aforo.ver);
router.post('/aforo/publicar', aforo.publicar);
router.get('/aforo/export.csv', aforo.exportCsv);

export default router;
