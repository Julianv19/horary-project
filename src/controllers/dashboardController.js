// =====================================================================
//  dashboardController.js — Controlador del Tablero
// =====================================================================
import dashboardService from '../services/dashboardService.js';

export function index(req, res) {
  const data = dashboardService.getDashboardData(req.query.sede);
  res.render('pages/dashboard', {
    titulo: 'Tablero de horarios',
    ...data,
  });
}

export default { index };
