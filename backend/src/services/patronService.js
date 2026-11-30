// =====================================================================
//  patronService.js — Gestión de plantillas y turnos de patrones
// =====================================================================
import Patron, { RUTINAS } from '../models/patron.js';
import { DIAS } from '../lib/fechas.js';

export const patronService = {
  listar() {
    return Patron.all();
  },

  obtenerPorId(id) {
    const patron = Patron.find(id);
    if (!patron) return null;
    return {
      patron,
      turnosPorDia: Patron.turnosConIdPorDia(patron.id),
      RUTINAS,
      DIAS,
    };
  },

  crear(datos) {
    return Patron.create(datos);
  },

  actualizar(id, datos) {
    return Patron.update(id, datos);
  },

  eliminar(id) {
    return Patron.remove(id);
  },

  agregarTurno(id, diaSemana, horaInicio, horaFin) {
    if (!horaInicio || !horaFin) throw new Error('Horas obligatorias.');
    if (horaFin <= horaInicio) throw new Error('La hora fin debe ser mayor que la de inicio.');
    return Patron.addTurno(id, Number(diaSemana), horaInicio, horaFin);
  },

  eliminarTurno(id, turnoId) {
    return Patron.removeTurno(id, turnoId);
  },
};

export default patronService;
