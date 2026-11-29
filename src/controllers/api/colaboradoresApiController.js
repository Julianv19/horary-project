// =====================================================================
//  colaboradoresApiController — CRUD JSON de colaboradores para el SPA
// =====================================================================
import Usuario from '../../models/usuario.js';
import Sede from '../../models/sede.js';
import Rol from '../../models/rol.js';
import Jornada from '../../models/jornada.js';
import Patron from '../../models/patron.js';
import { RESTRICCION_TIPOS, RESTRICCION_TURNOS } from '../../lib/restricciones.js';

export function list(req, res) {
  res.json(Usuario.listar());
}

export function opciones(req, res) {
  res.json({
    sedes: Sede.activas().map((s) => ({ value: s.id, label: s.nombre })),
    roles: Rol.all().map((r) => ({ value: r.id, label: `${r.area} · ${r.nombre}` })),
    jornadas: Jornada.all().map((j) => ({ value: j.id, label: `${j.codigo} — ${j.nombre}` })),
    patrones: Patron.all().map((p) => ({ value: p.id, label: p.nombre })),
    restriccionTipos: RESTRICCION_TIPOS.map((t) => ({ value: t.val, label: t.label })),
    restriccionTurnos: RESTRICCION_TURNOS.map((t) => ({ value: t.val, label: t.label })),
  });
}

export function get(req, res) {
  const usuario = Usuario.find(req.params.id);
  if (!usuario) return res.status(404).json({ error: 'No existe el colaborador.' });
  res.json(usuario);
}

export function create(req, res) {
  try {
    const r = Usuario.create(req.body);
    res.status(201).json({ id: r.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export function update(req, res) {
  try {
    Usuario.update(req.params.id, req.body);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export function remove(req, res) {
  try {
    Usuario.remove(req.params.id);
    res.json({ ok: true });
  } catch (e) {
    res.status(409).json({ error: 'No se puede eliminar: tiene registros asociados.' });
  }
}

export default { list, opciones, get, create, update, remove };
