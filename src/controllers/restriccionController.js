// =====================================================================
//  restriccionController.js — Controlador de restricciones por colaborador
// =====================================================================
import restriccionService from '../services/restriccionService.js';

export function index(req, res) {
  const data = restriccionService.obtenerDatosVista(req.params.id);
  if (!data) return res.redirect('/colaboradores?err=' + encodeURIComponent('No existe el colaborador.'));
  res.render('restriccion/index', {
    titulo: 'Restricciones',
    ...data,
    flash: { ok: req.query.ok || null, err: req.query.err || null },
  });
}

export function crear(req, res) {
  const id = req.params.id;
  try {
    restriccionService.crear(id, req.body);
    res.redirect(`/colaboradores/${id}/restricciones?ok=${encodeURIComponent('Restricción agregada.')}`);
  } catch (e) {
    res.redirect(`/colaboradores/${id}/restricciones?err=${encodeURIComponent(e.message)}`);
  }
}

export function eliminar(req, res) {
  restriccionService.eliminar(req.params.rid);
  res.redirect(`/colaboradores/${req.params.id}/restricciones?ok=${encodeURIComponent('Restricción eliminada.')}`);
}

export function toggle(req, res) {
  restriccionService.toggle(req.params.rid);
  res.redirect(`/colaboradores/${req.params.id}/restricciones?ok=${encodeURIComponent('Estado actualizado.')}`);
}

export function estado(req, res) {
  restriccionService.setEstado(req.params.rid, req.body.estado);
  res.redirect(`/colaboradores/${req.params.id}/restricciones?ok=${encodeURIComponent('Solicitud ' + (req.body.estado || '').toLowerCase() + '.')}`);
}

export default { index, crear, eliminar, toggle, estado };
