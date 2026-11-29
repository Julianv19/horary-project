// =====================================================================
//  descansoService.js — Lógica de negocio para solicitudes de descanso
// =====================================================================
import Descanso from '../models/descanso.js';
import Usuario from '../models/usuario.js';
import { DIAS, parseYMD, diaSemanaLunes0 } from '../lib/fechas.js';

export const descansoService = {
  listar() {
    return Descanso.all().map((s) => ({
      ...s,
      diaNombre: DIAS[diaSemanaLunes0(parseYMD(s.fecha))],
    }));
  },

  obtenerUsuarios() {
    return Usuario.listar();
  },

  crear(datos) {
    if (!datos.usuario_id || !datos.fecha) {
      throw new Error('Colaborador y fecha son obligatorios.');
    }
    return Descanso.create(datos);
  },

  cambiarEstado(id, estado) {
    return Descanso.setEstado(id, estado);
  },

  eliminar(id) {
    return Descanso.remove(id);
  },
};

export default descansoService;
