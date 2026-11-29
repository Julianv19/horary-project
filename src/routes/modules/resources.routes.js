// =====================================================================
//  resources.routes.js — Enrutamiento dinámico de recursos CRUD
//  (sedes, áreas, roles, jornadas, colaboradores)
// =====================================================================
import { Router } from 'express';
import { crudFactory, registrarRutas } from '../../controllers/crudFactory.js';
import resources from '../../config/resources.js';

const router = Router();

for (const cfg of Object.values(resources)) {
  registrarRutas(router, cfg.basePath, crudFactory(cfg));
}

export default router;
