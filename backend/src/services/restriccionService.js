// =====================================================================
//  restriccionService.js — Gestión de restricciones por colaborador
// =====================================================================
import Restriccion, { RESTRICCION2_TIPOS } from '../models/restriccion.js';
import Usuario from '../models/usuario.js';
import { DIAS } from '../lib/fechas.js';
import { RESTRICCION_TURNOS as TURNOS } from '../lib/restricciones.js';

export const restriccionService = {
  async obtenerDatosVista(usuarioId) {
    const usuario = await Usuario.find(usuarioId);
    if (!usuario) return null;

    return {
      usuario,
      restricciones: await Restriccion.porUsuario(usuario.id),
      tipos: RESTRICCION2_TIPOS,
      turnos: TURNOS,
      DIAS,
    };
  },

  async crear(usuarioId, datos) {
    if (!datos.tipo) {
      throw new Error('Selecciona un tipo de restricción.');
    }
    return Restriccion.create(usuarioId, datos);
  },

  async eliminar(restriccionId) {
    return Restriccion.remove(restriccionId);
  },

  async toggle(restriccionId) {
    return Restriccion.toggle(restriccionId);
  },

  async setEstado(restriccionId, nuevoEstado) {
    return Restriccion.setEstado(restriccionId, nuevoEstado);
  },
};

export default restriccionService;
