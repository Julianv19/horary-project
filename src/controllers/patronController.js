// =====================================================================
//  patronController.js — Controlador de patrones de turnos
// =====================================================================
import patronService from '../services/patronService.js';
import { RUTINAS } from '../models/patron.js';
import { DIAS } from '../lib/fechas.js';

export function index(req, res) {
  res.render('patron/list', {
    titulo: 'Patrones de turnos',
    patrones: patronService.listar(),
    flash: { ok: req.query.ok || null, err: req.query.err || null },
  });
}

export function formNew(req, res) {
  res.render('patron/form', {
    titulo: 'Nuevo patrón',
    patron: {},
    turnosPorDia: {},
    RUTINAS,
    DIAS,
    esNuevo: true,
    error: null,
  });
}

export function crear(req, res) {
  try {
    const r = patronService.crear(req.body);
    res.redirect(`/patrones/${r.lastInsertRowid}/editar?ok=${encodeURIComponent('Patrón creado. Agrega sus turnos por día.')}`);
  } catch (e) {
    res.status(400).render('patron/form', {
      titulo: 'Nuevo patrón',
      patron: req.body,
      turnosPorDia: {},
      RUTINAS,
      DIAS,
      esNuevo: true,
      error: e.message,
    });
  }
}

export function formEdit(req, res) {
  const data = patronService.obtenerPorId(req.params.id);
  if (!data) return res.redirect('/patrones?err=' + encodeURIComponent('No existe el patrón.'));
  res.render('patron/form', {
    titulo: `Editar patrón: ${data.patron.nombre}`,
    ...data,
    esNuevo: false,
    error: null,
    flash: { ok: req.query.ok || null, err: req.query.err || null },
  });
}

export function actualizar(req, res) {
  patronService.actualizar(req.params.id, req.body);
  res.redirect(`/patrones/${req.params.id}/editar?ok=${encodeURIComponent('Patrón actualizado.')}`);
}

export function eliminar(req, res) {
  patronService.eliminar(req.params.id);
  res.redirect(`/patrones?ok=${encodeURIComponent('Patrón eliminado.')}`);
}

export function addTurno(req, res) {
  const id = req.params.id;
  try {
    patronService.agregarTurno(id, req.body.dia_semana, req.body.hora_inicio, req.body.hora_fin);
    res.redirect(`/patrones/${id}/editar?ok=${encodeURIComponent('Turno agregado.')}`);
  } catch (e) {
    res.redirect(`/patrones/${id}/editar?err=${encodeURIComponent(e.message)}`);
  }
}

export function removeTurno(req, res) {
  patronService.eliminarTurno(req.params.id, req.params.tid);
  res.redirect(`/patrones/${req.params.id}/editar?ok=${encodeURIComponent('Turno eliminado.')}`);
}

export default { index, formNew, crear, formEdit, actualizar, eliminar, addTurno, removeTurno };
