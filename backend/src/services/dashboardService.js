// =====================================================================
//  dashboardService.js — Lógica de negocio y métricas del Tablero
// =====================================================================
import Catalogo from '../models/catalogo.js';
import Usuario from '../models/usuario.js';

export const dashboardService = {
  async getDashboardData(requestedSedeId) {
    const sedes = await Catalogo.sedes();
    const sedeId = requestedSedeId ? Number(requestedSedeId) : (sedes[0]?.id ?? null);
    const usuarios = await Usuario.listar(sedeId);

    // Indicadores consolidados por estado (req 11)
    const estados = {
      DISPONIBLE: 0,
      DESCANSO: 0,
      INCAPACIDAD: 0,
      VACACIONES: 0,
      INDUCCION: 0,
      AUSENTE: 0,
      INACTIVO: 0,
    };
    for (const u of usuarios) {
      estados[u.estado] = (estados[u.estado] || 0) + 1;
    }

    const indicadores = [
      { label: 'Colaboradores', valor: usuarios.length, cls: '' },
      { label: 'Disponibles', valor: estados.DISPONIBLE, cls: 'est-disp' },
      { label: 'Descansando', valor: estados.DESCANSO, cls: 'est-desc' },
      { label: 'Incapacidad', valor: estados.INCAPACIDAD, cls: 'est-inc' },
      { label: 'Vacaciones', valor: estados.VACACIONES, cls: 'est-vac' },
      { label: 'En inducción', valor: estados.INDUCCION, cls: 'est-ind' },
    ];

    // Agrupar colaboradores por área y por rol (lista única discriminada por rol)
    const porArea = new Map();
    for (const u of usuarios) {
      if (!porArea.has(u.area)) porArea.set(u.area, new Map());
      const roles = porArea.get(u.area);
      if (!roles.has(u.rol)) roles.set(u.rol, { color: u.rol_color, personas: [] });
      roles.get(u.rol).personas.push(u);
    }

    const grupos = [...porArea.entries()].map(([area, roles]) => ({
      area,
      roles: [...roles.entries()].map(([rol, info]) => ({
        rol,
        color: info.color,
        personas: info.personas,
      })),
    }));

    return {
      sedes,
      sedeId,
      jornadas: await Catalogo.jornadas(),
      totalColaboradores: usuarios.length,
      contarPorArea: await Usuario.contarPorArea(sedeId),
      indicadores,
      grupos,
    };
  },
};

export default dashboardService;
