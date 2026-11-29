// =====================================================================
//  miHorario.routes.js — Ruta del portal personal de colaborador
// =====================================================================
import { Router } from 'express';
import * as miHorario from '../../controllers/miHorarioController.js';
import { requireLogin } from '../../middleware/auth.js';

const router = Router();

router.get('/mi-horario', requireLogin, miHorario.index);

export default router;
