// =====================================================================
//  cobertura.routes.js — Rutas de definición de cobertura
// =====================================================================
import { Router } from 'express';
import * as cobertura from '../../controllers/coberturaController.js';

const router = Router();

router.get('/cobertura', cobertura.editor);
router.post('/cobertura', cobertura.guardar);

export default router;
