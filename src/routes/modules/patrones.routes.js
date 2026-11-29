// =====================================================================
//  patrones.routes.js — Rutas de plantillas y patrones de turnos
// =====================================================================
import { Router } from 'express';
import * as patron from '../../controllers/patronController.js';

const router = Router();

router.get('/patrones', patron.index);
router.get('/patrones/nuevo', patron.formNew);
router.post('/patrones', patron.crear);
router.get('/patrones/:id/editar', patron.formEdit);
router.post('/patrones/:id', patron.actualizar);
router.post('/patrones/:id/eliminar', patron.eliminar);
router.post('/patrones/:id/turnos', patron.addTurno);
router.post('/patrones/:id/turnos/:tid/eliminar', patron.removeTurno);

export default router;
