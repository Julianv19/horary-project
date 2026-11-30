// =====================================================================
//  sugerenciasApiController — sugerencias y solicitudes previas (SPA)
// =====================================================================
import Sugerencia, { SUGERENCIA_TIPOS } from '../../models/sugerencia.js';
import Usuario from '../../models/usuario.js';
import Sede from '../../models/sede.js';
import { RESTRICCION_TURNOS } from '../../lib/restricciones.js';
import sugerenciaService from '../../services/sugerenciaService.js';

export async function list(req, res) {
  const sedeId = req.query.sede ? Number(req.query.sede) : null;
  res.json(await Sugerencia.all(sedeId));
}

export async function opciones(req, res) {
  res.json({
    usuarios: (await Usuario.listar()).map((u) => ({ id: u.id, nombre: u.nombre })),
    sedes: (await Sede.activas()).map((s) => ({ id: s.id, nombre: s.nombre })),
    tipos: SUGERENCIA_TIPOS,
    turnos: RESTRICCION_TURNOS,
  });
}

export async function create(req, res) {
  try {
    await sugerenciaService.crear(req.body);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function toggle(req, res) {
  await sugerenciaService.toggle(Number(req.params.id));
  res.json({ ok: true });
}

export async function remove(req, res) {
  await sugerenciaService.eliminar(Number(req.params.id));
  res.json({ ok: true });
}

export default { list, opciones, create, toggle, remove };
