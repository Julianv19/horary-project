// =====================================================================
//  contingencias.routes.js — Rutas de contingencias operativas e historial
// =====================================================================
import { Router } from 'express';
import * as contingencia from '../../controllers/contingenciaController.js';

const router = Router();

router.get('/contingencias', contingencia.index);
router.post('/contingencias', contingencia.crear);
router.get('/contingencias/:id', contingencia.detalle);
router.post('/contingencias/:id/aplicar', contingencia.aplicar);
router.post('/contingencias/:id/sin-reemplazo', contingencia.sinReemplazo);
router.get('/historial', contingencia.historial);

export default router;
