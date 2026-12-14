// =====================================================================
//  contingenciasApiController — contingencias operativas (SPA)
// =====================================================================
import { Contingencia, Historial } from '../../models/contingencia.js';
import Usuario from '../../models/usuario.js';
import Sede from '../../models/sede.js';
import * as servicio from '../../services/contingenciaService.js';
import { sedeEfectiva, puedeSede, puedeUsuario } from '../../lib/scope.js';

// Guarda: ¿la contingencia :id es de la sede propia?
async function guardarId(req, res) {
  const c = await Contingencia.find(Number(req.params.id));
  if (!c) { res.status(404).json({ error: 'No existe la contingencia.' }); return null; }
  if (!puedeSede(req, c.sede_id)) { res.status(403).json({ error: 'No autorizado para esta sede.' }); return null; }
  return c;
}

export async function list(req, res) {
  res.json(await Contingencia.all(sedeEfectiva(req, null)));
}

export async function opciones(req, res) {
  res.json({
    usuarios: (await Usuario.listar(sedeEfectiva(req, null))).map((u) => ({ id: u.id, nombre: u.nombre })),
    sedes: (await Sede.activas()).filter((s) => puedeSede(req, s.id)).map((s) => ({ id: s.id, nombre: s.nombre })),
  });
}

export async function create(req, res) {
  try {
    if (!req.body.usuario_id || !req.body.fecha) throw new Error('Colaborador y fecha son obligatorios.');
    if (!(await puedeUsuario(req, Number(req.body.usuario_id)))) return res.status(403).json({ error: 'Colaborador de otra sede.' });
    if (!req.body.sede_id) req.body.sede_id = (await Usuario.find(Number(req.body.usuario_id)))?.sede_id;
    const r = await Contingencia.create(req.body);
    res.status(201).json({ ok: true, id: r.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function detalle(req, res) {
  if (!(await guardarId(req, res))) return;
  const data = await servicio.buscarReemplazos(Number(req.params.id));
  if (!data) return res.status(404).json({ error: 'No existe la contingencia.' });
  const { prog, ...resto } = data;
  res.json({
    sinProgramacion: false,
    mensaje: null,
    afectado: null,
    afectados: [],
    propuestas: [],
    alerta: [],
    ...resto,
  });
}

export async function aplicar(req, res) {
  if (!(await guardarId(req, res))) return;
  const responsable = req.cuenta?.nombre || req.cuenta?.username || 'admin';
  const r = await servicio.aplicar(Number(req.params.id), Number(req.body.reemplazo_id), responsable);
  if (r.error) return res.status(400).json({ error: r.error });
  res.json({ ok: true });
}

export async function sinReemplazo(req, res) {
  if (!(await guardarId(req, res))) return;
  await Contingencia.setEstado(Number(req.params.id), 'SIN_REEMPLAZO', null);
  res.json({ ok: true });
}

export async function historial(req, res) {
  const rows = await Historial.all();
  const propia = req.cuenta?.sede_id;
  if (!propia) return res.json(rows);
  const ids = new Set((await Usuario.listar(propia)).map((u) => u.id));
  res.json(rows.filter((r) => ids.has(r.usuario_afectado_id)));
}

export default { list, opciones, create, detalle, aplicar, sinReemplazo, historial };
