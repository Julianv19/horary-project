// =====================================================================
//  restricciones.routes.js — Rutas de restricciones por colaborador
// =====================================================================
import { Router } from 'express';
import * as restriccion from '../../controllers/restriccionController.js';

const router = Router();

router.get('/colaboradores/:id/restricciones', restriccion.index);
router.post('/colaboradores/:id/restricciones', restriccion.crear);
router.post('/colaboradores/:id/restricciones/:rid/eliminar', restriccion.eliminar);
router.post('/colaboradores/:id/restricciones/:rid/toggle', restriccion.toggle);
router.post('/colaboradores/:id/restricciones/:rid/estado', restriccion.estado);

export default router;
