// =====================================================================
//  dashboardApiController — Endpoint JSON del tablero para el SPA
// =====================================================================
import { dashboardService } from '../../services/dashboardService.js';

export async function index(req, res) {
  return res.json(await dashboardService.getDashboardData(req.query.sede));
}

export default { index };
