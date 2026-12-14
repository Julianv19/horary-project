// =====================================================================
//  descansosApiController — solicitudes de descanso (SPA)
// =====================================================================
import Usuario from '../../models/usuario.js';
import Descanso from '../../models/descanso.js';
import descansoService from '../../services/descansoService.js';
import { sedeEfectiva, filtrarPorUsuario, puedeUsuario } from '../../lib/scope.js';

// Guarda: ¿el descanso :id pertenece a un colaborador de la sede propia?
async function guardarId(req, res) {
  const d = await Descanso.find(Number(req.params.id));
  if (!d) { res.status(404).json({ error: 'No existe la solicitud.' }); return null; }
  if (!(await puedeUsuario(req, d.usuario_id))) { res.status(403).json({ error: 'No autorizado para esta sede.' }); return null; }
  return d;
}

export async function list(req, res) {
  res.json(await filtrarPorUsuario(req, await descansoService.listar()));
}

export async function opciones(req, res) {
  res.json({
    usuarios: (await Usuario.listar(sedeEfectiva(req, null))).map((u) => ({ id: u.id, nombre: u.nombre })),
  });
}

export async function create(req, res) {
  try {
    if (!(await puedeUsuario(req, Number(req.body.usuario_id)))) return res.status(403).json({ error: 'Colaborador de otra sede.' });
    const r = await descansoService.crear(req.body);
    res.status(201).json({ ok: true, id: r.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function estado(req, res) {
  try {
    if (!(await guardarId(req, res))) return;
    await descansoService.cambiarEstado(Number(req.params.id), req.body.estado);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function remove(req, res) {
  if (!(await guardarId(req, res))) return;
  await descansoService.eliminar(Number(req.params.id));
  res.json({ ok: true });
}

export default { list, opciones, create, estado, remove };
