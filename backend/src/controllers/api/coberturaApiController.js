// =====================================================================
//  coberturaApiController — cobertura requerida por sede/día (SPA)
// =====================================================================
import Cobertura from '../../models/cobertura.js';
import coberturaService from '../../services/coberturaService.js';
import { sedeEfectiva, puedeSede } from '../../lib/scope.js';

export async function editor(req, res) {
  const d = await coberturaService.obtenerDatosEditor(sedeEfectiva(req, req.query.sede), req.query.dia);
  res.json({
    sedes: d.sedes.filter((s) => puedeSede(req, s.id)).map((s) => ({ id: s.id, nombre: s.nombre })),
    sedeId: d.sedeId,
    dia: d.dia,
    dias: d.DIAS,
    roles: d.roles.map((r) => ({ id: r.id, nombre: r.nombre, area: r.area, color: r.color })),
    horas: d.horas,
    matriz: d.matriz,
  });
}

export async function guardar(req, res) {
  const sedeId = sedeEfectiva(req, req.body.sede_id);
  const dia = Number(req.body.dia);
  const celdas = req.body.celdas || {};
  for (const [clave, valor] of Object.entries(celdas)) {
    const m = clave.match(/^(\d+)_(\d+)$/);
    if (!m) continue;
    await Cobertura.upsert(sedeId, Number(m[1]), dia, Number(m[2]), Number(valor) || 0);
  }
  res.json({ ok: true });
}

export async function copiar(req, res) {
  const sedeId = sedeEfectiva(req, req.body.sede_id);
  const diaOrigen = Number(req.body.dia_origen);
  const diasDestino = (req.body.dias_destino || [])
    .map(Number)
    .filter((d) => d >= 0 && d <= 6 && d !== diaOrigen);
  if (diasDestino.length === 0) return res.status(400).json({ error: 'Elige al menos un día destino.' });
  await Cobertura.copiarADias(sedeId, diaOrigen, diasDestino);
  res.json({ ok: true, copiados: diasDestino.length });
}

export default { editor, guardar, copiar };
