// =====================================================================
//  dominicalService.js — Control de descansos dominicales por mes
// =====================================================================
import Sede from '../models/sede.js';
import Dominical from '../models/dominical.js';

export const dominicalService = {
  obtenerReporte(requestedSedeId, mesQuery) {
    const sedes = Sede.activas();
    const sedeId = requestedSedeId ? Number(requestedSedeId) : (sedes[0]?.id ?? null);

    const hoy = new Date();
    const mesStr = mesQuery || `${hoy.getUTCFullYear()}-${String(hoy.getUTCMonth() + 1).padStart(2, '0')}`;
    const anio = Number(mesStr.slice(0, 4));
    const mes = Number(mesStr.slice(5, 7));

    const reporte = sedeId ? Dominical.reporteMes(sedeId, anio, mes) : { domingos: [], colaboradores: [] };

    return {
      sedes,
      sedeId,
      mesStr,
      reporte,
    };
  },
};

export default dominicalService;
