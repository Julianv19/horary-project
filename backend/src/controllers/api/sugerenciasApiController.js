// =====================================================================
//  sugerenciasApiController — sugerencias y solicitudes previas (SPA)
// =====================================================================
import Sugerencia, { SUGERENCIA_TIPOS } from '../../models/sugerencia.js';
import Usuario from '../../models/usuario.js';
import Sede from '../../models/sede.js';
import { RESTRICCION_TURNOS } from '../../lib/restricciones.js';
import sugerenciaService from '../../services/sugerenciaService.js';
import { sedeEfectiva, puedeSede, puedeUsuario } from '../../lib/scope.js';

export async function list(req, res) {
  res.json(await Sugerencia.all(sedeEfectiva(req, req.query.sede)));
}

export async function opciones(req, res) {
  res.json({
    usuarios: (await Usuario.listar(sedeEfectiva(req, null))).map((u) => ({ id: u.id, nombre: u.nombre })),
    sedes: (await Sede.activas()).filter((s) => puedeSede(req, s.id)).map((s) => ({ id: s.id, nombre: s.nombre })),
    tipos: SUGERENCIA_TIPOS,
    turnos: RESTRICCION_TURNOS,
  });
}

export async function create(req, res) {
  try {
    const propia = req.cuenta?.sede_id;
    if (propia) {
      req.body.sede_id = propia;
      if (!(await puedeUsuario(req, Number(req.body.usuario_id)))) return res.status(403).json({ error: 'Colaborador de otra sede.' });
    }
    await sugerenciaService.crear(req.body);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function toggle(req, res) {
  const s = await Sugerencia.find(Number(req.params.id));
  if (!s) return res.status(404).json({ error: 'No existe la sugerencia.' });
  if (!puedeSede(req, s.sede_id)) return res.status(403).json({ error: 'No autorizado para esta sede.' });
  await sugerenciaService.toggle(Number(req.params.id));
  res.json({ ok: true });
}

export async function remove(req, res) {
  const s = await Sugerencia.find(Number(req.params.id));
  if (!s) return res.status(404).json({ error: 'No existe la sugerencia.' });
  if (!puedeSede(req, s.sede_id)) return res.status(403).json({ error: 'No autorizado para esta sede.' });
  await sugerenciaService.eliminar(Number(req.params.id));
  res.json({ ok: true });
}

export default { list, opciones, create, toggle, remove };
