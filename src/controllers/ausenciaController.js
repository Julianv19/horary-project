// =====================================================================
//  ausenciaController.js — Controlador de ausencias e incapacidades
// =====================================================================
import ausenciaService from '../services/ausenciaService.js';

export function index(req, res) {
  const data = ausenciaService.obtenerDatosVista();
  res.render('ausencia/index', {
    titulo: 'Incapacidades y ausencias',
    ...data,
    flash: { ok: req.query.ok || null, err: req.query.err || null },
  });
}

export function crear(req, res) {
  try {
    ausenciaService.crear(req.body);
    res.redirect(`/incapacidades?ok=${encodeURIComponent('Ausencia registrada.')}`);
  } catch (e) {
    res.redirect(`/incapacidades?err=${encodeURIComponent(e.message)}`);
  }
}

export function eliminar(req, res) {
  ausenciaService.eliminar(req.params.id);
  res.redirect(`/incapacidades?ok=${encodeURIComponent('Ausencia eliminada.')}`);
}

export function aplicar(req, res) {
  const { sede_id, semana } = req.body;
  const r = ausenciaService.aplicar(sede_id, semana);
  if (r.sinProgramacion) {
    return res.redirect(`/incapacidades?err=${encodeURIComponent('No hay horario generado para esa semana. Genéralo primero en Aforo.')}`);
  }
  res.redirect(`/aforo/ver?sede=${sede_id}&semana=${semana}&ok=${encodeURIComponent(`Programación ajustada: ${r.eliminados} turnos retirados por ausencias.`)}`);
}

export default { index, crear, eliminar, aplicar };
