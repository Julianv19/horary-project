// =====================================================================
//  dashboardApiController — Endpoint JSON del tablero para el SPA
// =====================================================================
import { dashboardService } from '../../services/dashboardService.js';

export function index(req, res) {
  return res.json(dashboardService.getDashboardData(req.query.sede));
}

export default { index };
