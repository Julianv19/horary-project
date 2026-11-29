// =====================================================================
//  index.js — Orquestador Central de Rutas Modulares
//  Inspirado en router.jsx / features routing de Cafeterito.
// =====================================================================
import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';

// Módulos de rutas desacoplados
import authRoutes from './modules/auth.routes.js';
import miHorarioRoutes from './modules/miHorario.routes.js';
import dashboardRoutes from './modules/dashboard.routes.js';
import resourcesRoutes from './modules/resources.routes.js';
import restriccionesRoutes from './modules/restricciones.routes.js';
import coberturaRoutes from './modules/cobertura.routes.js';
import aforoRoutes from './modules/aforo.routes.js';
import descansosRoutes from './modules/descansos.routes.js';
import ausenciasRoutes from './modules/ausencias.routes.js';
import patronesRoutes from './modules/patrones.routes.js';
import sugerenciasRoutes from './modules/sugerencias.routes.js';
import contingenciasRoutes from './modules/contingencias.routes.js';
import dominicalesRoutes from './modules/dominicales.routes.js';

const router = Router();

// ===================== 1. Rutas Públicas (Auth y Health) =====================
router.use(authRoutes);

// ===================== 2. Portal de Colaborador (Requiere Sesión) =============
router.use(miHorarioRoutes);

// ===================== 3. Módulos de Administración (Exigen Rol Admin) =======
router.use(requireAdmin);

router.use(dashboardRoutes);
router.use(resourcesRoutes);
router.use(restriccionesRoutes);
router.use(coberturaRoutes);
router.use(aforoRoutes);
router.use(descansosRoutes);
router.use(ausenciasRoutes);
router.use(patronesRoutes);
router.use(sugerenciasRoutes);
router.use(contingenciasRoutes);
router.use(dominicalesRoutes);

export default router;
