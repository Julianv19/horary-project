// =====================================================================
//  descansoController.js — Controlador de solicitudes de descanso
// =====================================================================
import descansoService from '../services/descansoService.js';

export function index(req, res) {
  const solicitudes = descansoService.listar();
  const usuarios = descansoService.obtenerUsuarios();

  res.render('descanso/index', {
    titulo: 'Solicitudes de descanso',
    solicitudes,
    usuarios,
    flash: { ok: req.query.ok || null, err: req.query.err || null },
  });
}

export function crear(req, res) {
  try {
    descansoService.crear(req.body);
    res.redirect(`/descansos?ok=${encodeURIComponent('Solicitud registrada (pendiente).')}`);
  } catch (e) {
    res.redirect(`/descansos?err=${encodeURIComponent(e.message)}`);
  }
}

export function cambiarEstado(req, res) {
  try {
    descansoService.cambiarEstado(req.params.id, req.body.estado);
    res.redirect(`/descansos?ok=${encodeURIComponent('Solicitud ' + req.body.estado.toLowerCase() + '.')}`);
  } catch (e) {
    res.redirect(`/descansos?err=${encodeURIComponent(e.message)}`);
  }
}

export function eliminar(req, res) {
  descansoService.eliminar(req.params.id);
  res.redirect(`/descansos?ok=${encodeURIComponent('Solicitud eliminada.')}`);
}

export default { index, crear, cambiarEstado, eliminar };
