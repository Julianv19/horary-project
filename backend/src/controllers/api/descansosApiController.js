// =====================================================================
//  descansosApiController — solicitudes de descanso (SPA)
// =====================================================================
import Usuario from '../../models/usuario.js';
import descansoService from '../../services/descansoService.js';

export async function list(req, res) {
  res.json(await descansoService.listar());
}

export async function opciones(req, res) {
  res.json({
    usuarios: (await Usuario.listar()).map((u) => ({ id: u.id, nombre: u.nombre })),
  });
}

export async function create(req, res) {
  try {
    const r = await descansoService.crear(req.body);
    res.status(201).json({ ok: true, id: r.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function estado(req, res) {
  try {
    await descansoService.cambiarEstado(Number(req.params.id), req.body.estado);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function remove(req, res) {
  await descansoService.eliminar(Number(req.params.id));
  res.json({ ok: true });
}

export default { list, opciones, create, estado, remove };
