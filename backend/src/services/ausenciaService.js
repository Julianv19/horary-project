// =====================================================================
//  ausenciaService.js — Incapacidades, ausencias y aplicación a aforo
// =====================================================================
import Ausencia, { TIPOS } from '../models/ausencia.js';
import Usuario from '../models/usuario.js';
import Sede from '../models/sede.js';
import * as aforo from './aforoService.js';
import { lunesDe, toYMD } from '../lib/fechas.js';

export const ausenciaService = {
  async obtenerDatosVista() {
    const sedes = await Sede.activas();
    return {
      ausencias: await Ausencia.all(),
      usuarios: await Usuario.listar(),
      tipos: TIPOS,
      sedes,
      sedeId: sedes[0]?.id ?? null,
      semana: lunesDe(toYMD(new Date())),
    };
  },

  async crear(datos) {
    return Ausencia.create(datos);
  },

  async eliminar(id) {
    return Ausencia.remove(id);
  },

  async aplicar(sedeId, semana) {
    return aforo.aplicarAusencias(Number(sedeId), lunesDe(semana));
  },
};

export default ausenciaService;
