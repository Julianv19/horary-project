// =====================================================================
//  colaboradoresApiController — CRUD JSON de colaboradores para el SPA
// =====================================================================
import Usuario from '../../models/usuario.js';
import Sede from '../../models/sede.js';
import Rol from '../../models/rol.js';
import Jornada from '../../models/jornada.js';
import Patron from '../../models/patron.js';
import { RESTRICCION_TIPOS, RESTRICCION_TURNOS } from '../../lib/restricciones.js';

export async function list(req, res) {
  res.json(await Usuario.listar());
}

export async function opciones(req, res) {
  res.json({
    sedes: (await Sede.activas()).map((s) => ({ value: s.id, label: s.nombre })),
    roles: (await Rol.all()).map((r) => ({ value: r.id, label: `${r.area} · ${r.nombre}` })),
    jornadas: (await Jornada.all()).map((j) => ({ value: j.id, label: `${j.codigo} — ${j.nombre}` })),
    patrones: (await Patron.all()).map((p) => ({ value: p.id, label: p.nombre })),
    restriccionTipos: RESTRICCION_TIPOS.map((t) => ({ value: t.val, label: t.label })),
    restriccionTurnos: RESTRICCION_TURNOS.map((t) => ({ value: t.val, label: t.label })),
  });
}

export async function get(req, res) {
  const usuario = await Usuario.find(req.params.id);
  if (!usuario) return res.status(404).json({ error: 'No existe el colaborador.' });
  res.json(usuario);
}

export async function create(req, res) {
  try {
    const r = await Usuario.create(req.body);
    res.status(201).json({ id: r.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function update(req, res) {
  try {
    await Usuario.update(req.params.id, req.body);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function remove(req, res) {
  try {
    await Usuario.remove(req.params.id);
    res.json({ ok: true });
  } catch (e) {
    res.status(409).json({ error: 'No se puede eliminar: tiene registros asociados.' });
  }
}

export default { list, opciones, get, create, update, remove };
