// =====================================================================
//  dominicalesApiController — control de descansos dominicales (SPA)
// =====================================================================
import dominicalService from '../../services/dominicalService.js';

export async function index(req, res) {
  const data = await dominicalService.obtenerReporte(req.query.sede, req.query.mes);
  res.json({
    sedes: data.sedes.map((s) => ({ id: s.id, nombre: s.nombre })),
    sedeId: data.sedeId,
    mesStr: data.mesStr,
    reporte: data.reporte,
  });
}

export default { index };
