// =====================================================================
//  miHorarioController.js — Controlador del horario del colaborador
// =====================================================================
import miHorarioService from '../services/miHorarioService.js';

export function index(req, res) {
  const data = miHorarioService.obtenerHorarioColaborador(req.cuenta, req.query.semana);
  res.render('mi-horario/index', {
    titulo: 'Mi horario',
    ...data,
  });
}

export default { index };
