// =====================================================================
//  dashboardApiController — Endpoint JSON del tablero para el SPA
// =====================================================================
import { dashboardService } from '../../services/dashboardService.js';
import { sedeEfectiva, puedeSede } from '../../lib/scope.js';

export async function index(req, res) {
  const data = await dashboardService.getDashboardData(sedeEfectiva(req, req.query.sede));
  if (Array.isArray(data?.sedes)) data.sedes = data.sedes.filter((s) => puedeSede(req, s.id));
  return res.json(data);
}

export default { index };
