// =====================================================================
//  dominicalesApiController — control de descansos dominicales (SPA)
//  Reporte mensual (solo lectura) colaboradores × domingos: T/D/null.
// =====================================================================
import dominicalService from '../../services/dominicalService.js';

export function index(req, res) {
  const data = dominicalService.obtenerReporte(req.query.sede, req.query.mes);
  res.json({
    sedes: data.sedes.map((s) => ({ id: s.id, nombre: s.nombre })),
    sedeId: data.sedeId,
    mesStr: data.mesStr,
    reporte: data.reporte,
  });
}

export default { index };
