// =====================================================================
//  restriccionesApiController — restricciones por colaborador (SPA)
// =====================================================================
import restriccionService from '../../services/restriccionService.js';

export async function list(req, res) {
  const data = await restriccionService.obtenerDatosVista(Number(req.params.id));
  if (!data) return res.status(404).json({ error: 'No existe el colaborador.' });
  res.json({
    usuario: { id: data.usuario.id, nombre: data.usuario.nombre },
    restricciones: data.restricciones,
    tipos: data.tipos,
    turnos: data.turnos,
    dias: data.DIAS,
  });
}

export async function create(req, res) {
  try {
    await restriccionService.crear(Number(req.params.id), req.body);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function remove(req, res) {
  await restriccionService.eliminar(Number(req.params.rid));
  res.json({ ok: true });
}

export async function toggle(req, res) {
  await restriccionService.toggle(Number(req.params.rid));
  res.json({ ok: true });
}

export async function estado(req, res) {
  await restriccionService.setEstado(Number(req.params.rid), req.body.estado);
  res.json({ ok: true });
}

export default { list, create, remove, toggle, estado };
