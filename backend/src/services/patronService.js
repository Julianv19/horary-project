// =====================================================================
//  patronService.js — Gestión de plantillas y turnos de patrones
// =====================================================================
import Patron, { RUTINAS } from '../models/patron.js';
import { DIAS } from '../lib/fechas.js';

export const patronService = {
  async listar() {
    return Patron.all();
  },

  async obtenerPorId(id) {
    const patron = await Patron.find(id);
    if (!patron) return null;
    return {
      patron,
      turnosPorDia: await Patron.turnosConIdPorDia(patron.id),
      RUTINAS,
      DIAS,
    };
  },

  async crear(datos) {
    return Patron.create(datos);
  },

  async actualizar(id, datos) {
    return Patron.update(id, datos);
  },

  async eliminar(id) {
    return Patron.remove(id);
  },

  async agregarTurno(id, diaSemana, horaInicio, horaFin) {
    if (!horaInicio || !horaFin) throw new Error('Horas obligatorias.');
    if (horaFin <= horaInicio) throw new Error('La hora fin debe ser mayor que la de inicio.');
    return Patron.addTurno(id, Number(diaSemana), horaInicio, horaFin);
  },

  async eliminarTurno(id, turnoId) {
    return Patron.removeTurno(turnoId);
  },
};

export default patronService;
