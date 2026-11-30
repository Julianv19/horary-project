// =====================================================================
//  patronesApiController — patrones de turnos (SPA)
//  Plantillas con turnos por día (admite turnos partidos) que se asignan
//  a colaboradores y que el motor de aforo respeta al generar.
// =====================================================================
import Patron, { RUTINAS } from '../../models/patron.js';
import patronService from '../../services/patronService.js';
import { DIAS } from '../../lib/fechas.js';

export function opciones(req, res) {
  res.json({ rutinas: RUTINAS, dias: DIAS });
}

export function list(req, res) {
  res.json(patronService.listar());
}

export function get(req, res) {
  const data = patronService.obtenerPorId(Number(req.params.id));
  if (!data) return res.status(404).json({ error: 'No existe el patrón.' });
  res.json({
    patron: data.patron,
    turnosPorDia: data.turnosPorDia,
    rutinas: RUTINAS,
    dias: DIAS,
  });
}

export function create(req, res) {
  try {
    if (!req.body.nombre?.trim()) throw new Error('El nombre es obligatorio.');
    const r = patronService.crear(req.body);
    res.status(201).json({ ok: true, id: r.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export function update(req, res) {
  try {
    if (!req.body.nombre?.trim()) throw new Error('El nombre es obligatorio.');
    patronService.actualizar(Number(req.params.id), req.body);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export function remove(req, res) {
  patronService.eliminar(Number(req.params.id));
  res.json({ ok: true });
}

export function addTurno(req, res) {
  try {
    patronService.agregarTurno(Number(req.params.id), req.body.dia_semana, req.body.hora_inicio, req.body.hora_fin);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export function removeTurno(req, res) {
  // El modelo borra por id de turno; se llama directo para evitar el desajuste
  // de argumentos del service (que pasaba el id del patrón).
  Patron.removeTurno(Number(req.params.tid));
  res.json({ ok: true });
}

export default { opciones, list, get, create, update, remove, addTurno, removeTurno };
