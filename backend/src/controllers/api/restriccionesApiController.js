// =====================================================================
//  restriccionesApiController — restricciones por colaborador (SPA)
//  Sub-recurso de un colaborador: /colaboradores/:id/restricciones
// =====================================================================
import restriccionService from '../../services/restriccionService.js';

export function list(req, res) {
  const data = restriccionService.obtenerDatosVista(Number(req.params.id));
  if (!data) return res.status(404).json({ error: 'No existe el colaborador.' });
  res.json({
    usuario: { id: data.usuario.id, nombre: data.usuario.nombre },
    restricciones: data.restricciones,
    tipos: data.tipos,
    turnos: data.turnos,
    dias: data.DIAS,
  });
}

export function create(req, res) {
  try {
    restriccionService.crear(Number(req.params.id), req.body);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export function remove(req, res) {
  restriccionService.eliminar(Number(req.params.rid));
  res.json({ ok: true });
}

export function toggle(req, res) {
  restriccionService.toggle(Number(req.params.rid));
  res.json({ ok: true });
}

export function estado(req, res) {
  restriccionService.setEstado(Number(req.params.rid), req.body.estado);
  res.json({ ok: true });
}

export default { list, create, remove, toggle, estado };
