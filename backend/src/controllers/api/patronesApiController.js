// =====================================================================
//  patronesApiController — patrones de turnos (SPA)
// =====================================================================
import Patron, { RUTINAS } from '../../models/patron.js';
import patronService from '../../services/patronService.js';
import { DIAS } from '../../lib/fechas.js';

export async function opciones(req, res) {
  res.json({ rutinas: RUTINAS, dias: DIAS });
}

export async function list(req, res) {
  res.json(await patronService.listar());
}

export async function get(req, res) {
  const data = await patronService.obtenerPorId(Number(req.params.id));
  if (!data) return res.status(404).json({ error: 'No existe el patrón.' });
  res.json({
    patron: data.patron,
    turnosPorDia: data.turnosPorDia,
    rutinas: RUTINAS,
    dias: DIAS,
  });
}

export async function create(req, res) {
  try {
    if (!req.body.nombre?.trim()) throw new Error('El nombre es obligatorio.');
    const r = await patronService.crear(req.body);
    res.status(201).json({ ok: true, id: r.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function update(req, res) {
  try {
    if (!req.body.nombre?.trim()) throw new Error('El nombre es obligatorio.');
    await patronService.actualizar(Number(req.params.id), req.body);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function remove(req, res) {
  await patronService.eliminar(Number(req.params.id));
  res.json({ ok: true });
}

export async function addTurno(req, res) {
  try {
    await patronService.agregarTurno(Number(req.params.id), req.body.dia_semana, req.body.hora_inicio, req.body.hora_fin);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function removeTurno(req, res) {
  await Patron.removeTurno(Number(req.params.tid));
  res.json({ ok: true });
}

export default { opciones, list, get, create, update, remove, addTurno, removeTurno };
