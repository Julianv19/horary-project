// =====================================================================
//  sugerenciaController.js — Controlador de sugerencias y solicitudes
// =====================================================================
import sugerenciaService from '../services/sugerenciaService.js';

export function index(req, res) {
  const data = sugerenciaService.obtenerDatosVista();
  res.render('sugerencia/index', {
    titulo: 'Sugerencias y solicitudes',
    ...data,
    flash: { ok: req.query.ok || null, err: req.query.err || null },
  });
}

export function crear(req, res) {
  try {
    sugerenciaService.crear(req.body);
    res.redirect(`/sugerencias?ok=${encodeURIComponent('Sugerencia registrada.')}`);
  } catch (e) {
    res.redirect(`/sugerencias?err=${encodeURIComponent(e.message)}`);
  }
}

export function toggle(req, res) {
  sugerenciaService.toggle(req.params.id);
  res.redirect(`/sugerencias?ok=${encodeURIComponent('Estado actualizado.')}`);
}

export function eliminar(req, res) {
  sugerenciaService.eliminar(req.params.id);
  res.redirect(`/sugerencias?ok=${encodeURIComponent('Sugerencia eliminada.')}`);
}

export default { index, crear, toggle, eliminar };
