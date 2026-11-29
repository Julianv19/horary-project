// =====================================================================
//  restriccionService.js — Gestión de restricciones por colaborador
// =====================================================================
import Restriccion, { RESTRICCION2_TIPOS } from '../models/restriccion.js';
import Usuario from '../models/usuario.js';
import { DIAS } from '../lib/fechas.js';
import { RESTRICCION_TURNOS as TURNOS } from '../lib/restricciones.js';

export const restriccionService = {
  obtenerDatosVista(usuarioId) {
    const usuario = Usuario.find(usuarioId);
    if (!usuario) return null;

    return {
      usuario,
      restricciones: Restriccion.porUsuario(usuario.id),
      tipos: RESTRICCION2_TIPOS,
      turnos: TURNOS,
      DIAS,
    };
  },

  crear(usuarioId, datos) {
    if (!datos.tipo) {
      throw new Error('Selecciona un tipo de restricción.');
    }
    return Restriccion.create(usuarioId, datos);
  },

  eliminar(restriccionId) {
    return Restriccion.remove(restriccionId);
  },

  toggle(restriccionId) {
    return Restriccion.toggle(restriccionId);
  },

  setEstado(restriccionId, nuevoEstado) {
    return Restriccion.setEstado(restriccionId, nuevoEstado);
  },
};

export default restriccionService;
