// =====================================================================
//  contingenciasApiController — contingencias operativas (SPA)
//  Crear una contingencia, ver reemplazos viables y confirmarlos. Al
//  aplicar se protege el horario original y se registra en el historial.
// =====================================================================
import { Contingencia, Historial } from '../../models/contingencia.js';
import Usuario from '../../models/usuario.js';
import Sede from '../../models/sede.js';
import * as servicio from '../../services/contingenciaService.js';

export function list(req, res) {
  res.json(Contingencia.all());
}

export function opciones(req, res) {
  res.json({
    usuarios: Usuario.listar().map((u) => ({ id: u.id, nombre: u.nombre })),
    sedes: Sede.activas().map((s) => ({ id: s.id, nombre: s.nombre })),
  });
}

export function create(req, res) {
  try {
    if (!req.body.usuario_id || !req.body.fecha) throw new Error('Colaborador y fecha son obligatorios.');
    if (!req.body.sede_id) req.body.sede_id = Usuario.find(Number(req.body.usuario_id))?.sede_id;
    const r = Contingencia.create(req.body);
    res.status(201).json({ ok: true, id: r.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export function detalle(req, res) {
  const data = servicio.buscarReemplazos(Number(req.params.id));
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

export function aplicar(req, res) {
  const responsable = req.cuenta?.nombre || req.cuenta?.username || 'admin';
  const r = servicio.aplicar(Number(req.params.id), Number(req.body.reemplazo_id), responsable);
  if (r.error) return res.status(400).json({ error: r.error });
  res.json({ ok: true });
}

export function sinReemplazo(req, res) {
  Contingencia.setEstado(Number(req.params.id), 'SIN_REEMPLAZO', null);
  res.json({ ok: true });
}

export function historial(req, res) {
  res.json(Historial.all());
}

export default { list, opciones, create, detalle, aplicar, sinReemplazo, historial };
