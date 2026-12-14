// =====================================================================
//  incapacidadesApiController — incapacidades y ausencias (SPA)
// =====================================================================
import Ausencia, { TIPOS } from '../../models/ausencia.js';
import Usuario from '../../models/usuario.js';
import Sede from '../../models/sede.js';
import ausenciaService from '../../services/ausenciaService.js';
import { lunesDe, toYMD } from '../../lib/fechas.js';
import { sedeEfectiva, puedeSede, puedeUsuario, filtrarPorUsuario } from '../../lib/scope.js';

export async function list(req, res) {
  res.json(await filtrarPorUsuario(req, await Ausencia.all()));
}

export async function opciones(req, res) {
  const sedes = (await Sede.activas()).filter((s) => puedeSede(req, s.id));
  res.json({
    usuarios: (await Usuario.listar(sedeEfectiva(req, null))).map((u) => ({ id: u.id, nombre: u.nombre })),
    tipos: TIPOS,
    sedes: sedes.map((s) => ({ id: s.id, nombre: s.nombre })),
    sedeId: sedes[0]?.id ?? null,
    semana: lunesDe(toYMD(new Date())),
  });
}

export async function create(req, res) {
  try {
    if (!(await puedeUsuario(req, Number(req.body.usuario_id)))) return res.status(403).json({ error: 'Colaborador de otra sede.' });
    await ausenciaService.crear(req.body);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function remove(req, res) {
  const a = await Ausencia.find(Number(req.params.id));
  if (!a) return res.status(404).json({ error: 'No existe la ausencia.' });
  if (!(await puedeUsuario(req, a.usuario_id))) return res.status(403).json({ error: 'No autorizado para esta sede.' });
  await ausenciaService.eliminar(Number(req.params.id));
  res.json({ ok: true });
}

export async function aplicar(req, res) {
  const sede_id = sedeEfectiva(req, req.body.sede_id);
  const { semana } = req.body;
  const r = await ausenciaService.aplicar(sede_id, semana);
  if (r.sinProgramacion) {
    return res.status(409).json({ error: 'No hay horario generado para esa semana. Genéralo primero en Aforo.' });
  }
  res.json({ ok: true, eliminados: r.eliminados });
}

export default { list, opciones, create, remove, aplicar };
