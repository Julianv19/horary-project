// =====================================================================
//  descansosApiController — solicitudes de descanso (SPA)
//  El colaborador las pide (PENDIENTE); el admin aprueba o rechaza.
// =====================================================================
import Usuario from '../../models/usuario.js';
import descansoService from '../../services/descansoService.js';

export function list(req, res) {
  res.json(descansoService.listar());
}

export function opciones(req, res) {
  res.json({
    usuarios: Usuario.listar().map((u) => ({ id: u.id, nombre: u.nombre })),
  });
}

export function create(req, res) {
  try {
    descansoService.crear(req.body);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export function estado(req, res) {
  try {
    descansoService.cambiarEstado(Number(req.params.id), req.body.estado);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export function remove(req, res) {
  descansoService.eliminar(Number(req.params.id));
  res.json({ ok: true });
}

export default { list, opciones, create, estado, remove };
