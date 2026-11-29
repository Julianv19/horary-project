// =====================================================================
//  dominicalController.js — Controlador de descansos dominicales
// =====================================================================
import dominicalService from '../services/dominicalService.js';

export function index(req, res) {
  const data = dominicalService.obtenerReporte(req.query.sede, req.query.mes);
  res.render('dominical/index', {
    titulo: 'Descansos dominicales',
    ...data,
  });
}

export default { index };
