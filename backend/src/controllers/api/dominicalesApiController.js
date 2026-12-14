// =====================================================================
//  dominicalesApiController — control de descansos dominicales (SPA)
// =====================================================================
import dominicalService from '../../services/dominicalService.js';
import { sedeEfectiva, puedeSede } from '../../lib/scope.js';

export async function index(req, res) {
  const data = await dominicalService.obtenerReporte(sedeEfectiva(req, req.query.sede), req.query.mes);
  res.json({
    sedes: data.sedes.filter((s) => puedeSede(req, s.id)).map((s) => ({ id: s.id, nombre: s.nombre })),
    sedeId: data.sedeId,
    mesStr: data.mesStr,
    reporte: data.reporte,
  });
}

export default { index };
