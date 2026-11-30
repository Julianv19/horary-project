// =====================================================================
//  incapacidadesApiController — incapacidades y ausencias (SPA)
//  Registra ausencias (incapacidad/licencia/vacaciones/permiso) y permite
//  aplicarlas a una semana ya generada (retira los turnos afectados).
// =====================================================================
import Ausencia, { TIPOS } from '../../models/ausencia.js';
import Usuario from '../../models/usuario.js';
import Sede from '../../models/sede.js';
import ausenciaService from '../../services/ausenciaService.js';
import { lunesDe, toYMD } from '../../lib/fechas.js';

export function list(req, res) {
  res.json(Ausencia.all());
}

export function opciones(req, res) {
  const sedes = Sede.activas();
  res.json({
    usuarios: Usuario.listar().map((u) => ({ id: u.id, nombre: u.nombre })),
    tipos: TIPOS,
    sedes: sedes.map((s) => ({ id: s.id, nombre: s.nombre })),
    sedeId: sedes[0]?.id ?? null,
    semana: lunesDe(toYMD(new Date())),
  });
}

export function create(req, res) {
  try {
    ausenciaService.crear(req.body);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export function remove(req, res) {
  ausenciaService.eliminar(Number(req.params.id));
  res.json({ ok: true });
}

export function aplicar(req, res) {
  const { sede_id, semana } = req.body;
  const r = ausenciaService.aplicar(sede_id, semana);
  if (r.sinProgramacion) {
    return res.status(409).json({ error: 'No hay horario generado para esa semana. Genéralo primero en Aforo.' });
  }
  res.json({ ok: true, eliminados: r.eliminados });
}

export default { list, opciones, create, remove, aplicar };
