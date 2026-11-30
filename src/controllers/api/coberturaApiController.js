// =====================================================================
//  coberturaApiController — cobertura requerida por sede/día (SPA)
//  Rejilla rol × hora. El rango de horas viene del horario de la sede.
// =====================================================================
import Cobertura from '../../models/cobertura.js';
import coberturaService from '../../services/coberturaService.js';

export function editor(req, res) {
  const d = coberturaService.obtenerDatosEditor(req.query.sede, req.query.dia);
  res.json({
    sedes: d.sedes.map((s) => ({ id: s.id, nombre: s.nombre })),
    sedeId: d.sedeId,
    dia: d.dia,
    dias: d.DIAS,
    roles: d.roles.map((r) => ({ id: r.id, nombre: r.nombre, area: r.area, color: r.color })),
    horas: d.horas,
    matriz: d.matriz,
  });
}

export function guardar(req, res) {
  const sedeId = Number(req.body.sede_id);
  const dia = Number(req.body.dia);
  const celdas = req.body.celdas || {};
  for (const [clave, valor] of Object.entries(celdas)) {
    const m = clave.match(/^(\d+)_(\d+)$/);
    if (!m) continue;
    Cobertura.upsert(sedeId, Number(m[1]), dia, Number(m[2]), Number(valor) || 0);
  }
  res.json({ ok: true });
}

export function copiar(req, res) {
  const sedeId = Number(req.body.sede_id);
  const diaOrigen = Number(req.body.dia_origen);
  const diasDestino = (req.body.dias_destino || [])
    .map(Number)
    .filter((d) => d >= 0 && d <= 6 && d !== diaOrigen);
  if (diasDestino.length === 0) return res.status(400).json({ error: 'Elige al menos un día destino.' });
  Cobertura.copiarADias(sedeId, diaOrigen, diasDestino);
  res.json({ ok: true, copiados: diasDestino.length });
}

export default { editor, guardar, copiar };
