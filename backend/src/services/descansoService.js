// =====================================================================
//  descansoService.js — Lógica de negocio para solicitudes de descanso
// =====================================================================
import Descanso from '../models/descanso.js';
import Usuario from '../models/usuario.js';
import { DIAS, parseYMD, diaSemanaLunes0 } from '../lib/fechas.js';

export const descansoService = {
  async listar() {
    return (await Descanso.all()).map((s) => ({
      ...s,
      diaNombre: DIAS[diaSemanaLunes0(parseYMD(s.fecha))],
    }));
  },

  async obtenerUsuarios() {
    return Usuario.listar();
  },

  async crear(datos) {
    if (!datos.usuario_id || !datos.fecha) {
      throw new Error('Colaborador y fecha son obligatorios.');
    }
    return Descanso.create(datos);
  },

  async cambiarEstado(id, estado) {
    return Descanso.setEstado(id, estado);
  },

  async eliminar(id) {
    return Descanso.remove(id);
  },
};

export default descansoService;
