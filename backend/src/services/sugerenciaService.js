// =====================================================================
//  sugerenciaService.js — Gestión de sugerencias y solicitudes previas
// =====================================================================
import Sugerencia, { SUGERENCIA_TIPOS } from '../models/sugerencia.js';
import Usuario from '../models/usuario.js';
import Sede from '../models/sede.js';
import { RESTRICCION_TURNOS } from '../lib/restricciones.js';

export const sugerenciaService = {
  async obtenerDatosVista() {
    return {
      sugerencias: await Sugerencia.all(),
      usuarios: await Usuario.listar(),
      sedes: await Sede.activas(),
      tipos: SUGERENCIA_TIPOS,
      turnos: RESTRICCION_TURNOS,
    };
  },

  async crear(datos) {
    if (!datos.usuario_id || !datos.tipo) {
      throw new Error('Colaborador y tipo son obligatorios.');
    }
    // Inferir sede del colaborador si no viene explícita
    if (!datos.sede_id) {
      const u = await Usuario.find(Number(datos.usuario_id));
      datos.sede_id = u?.sede_id;
    }
    return Sugerencia.create(datos);
  },

  async toggle(id) {
    return Sugerencia.toggle(id);
  },

  async eliminar(id) {
    return Sugerencia.remove(id);
  },
};

export default sugerenciaService;
