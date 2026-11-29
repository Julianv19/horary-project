// =====================================================================
//  coberturaService.js — Configuración de cobertura requerida
// =====================================================================
import Sede from '../models/sede.js';
import Rol from '../models/rol.js';
import Horario from '../models/horario.js';
import Cobertura from '../models/cobertura.js';
import { DIAS, horaANumero } from '../lib/fechas.js';

function calcularRangoHoras(sedeId, dia) {
  const h = Horario.mapaPorSede(sedeId)[dia];
  const open = h ? Math.floor(horaANumero(h.apertura)) : 10;
  const close = h ? Math.ceil(horaANumero(h.cierre)) : 22;
  const horas = [];
  for (let x = open; x < close; x++) horas.push(x);
  return horas;
}

export const coberturaService = {
  obtenerDatosEditor(requestedSedeId, requestedDia) {
    const sedes = Sede.activas();
    const sedeId = requestedSedeId ? Number(requestedSedeId) : (sedes[0]?.id ?? null);
    const dia = requestedDia != null ? Number(requestedDia) : 0;
    const roles = Rol.all();
    const horas = calcularRangoHoras(sedeId, dia);

    const matriz = {};
    for (const r of Cobertura.porSedeDia(sedeId, dia)) {
      (matriz[r.rol_id] ??= {});
      matriz[r.rol_id][r.hora] = r.personas;
    }

    return {
      sedes,
      sedeId,
      dia,
      DIAS,
      roles,
      horas,
      matriz,
    };
  },

  guardarMatriz(sedeId, dia, body) {
    for (const [key, value] of Object.entries(body)) {
      const m = key.match(/^c_(\d+)_(\d+)$/);
      if (!m) continue;
      const rolId = Number(m[1]);
      const hora = Number(m[2]);
      Cobertura.upsert(sedeId, rolId, dia, hora, Number(value) || 0);
    }
  },
};

export default coberturaService;
