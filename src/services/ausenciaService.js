// =====================================================================
//  ausenciaService.js — Incapacidades, ausencias y aplicación a aforo
// =====================================================================
import Ausencia, { TIPOS } from '../models/ausencia.js';
import Usuario from '../models/usuario.js';
import Sede from '../models/sede.js';
import * as aforo from './aforoService.js';
import { lunesDe, toYMD } from '../lib/fechas.js';

export const ausenciaService = {
  obtenerDatosVista() {
    const sedes = Sede.activas();
    return {
      ausencias: Ausencia.all(),
      usuarios: Usuario.listar(),
      tipos: TIPOS,
      sedes,
      sedeId: sedes[0]?.id ?? null,
      semana: lunesDe(toYMD(new Date())),
    };
  },

  crear(datos) {
    return Ausencia.create(datos);
  },

  eliminar(id) {
    return Ausencia.remove(id);
  },

  aplicar(sedeId, semana) {
    return aforo.aplicarAusencias(Number(sedeId), lunesDe(semana));
  },
};

export default ausenciaService;
