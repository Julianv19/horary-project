// =====================================================================
//  catalogosApiController — CRUD JSON genérico para los catálogos del SPA
//  (sedes, áreas, roles, jornadas, demanda, inducciones)
// =====================================================================
import Sede from '../../models/sede.js';
import Area from '../../models/area.js';
import Rol from '../../models/rol.js';
import Jornada from '../../models/jornada.js';
import Demanda, { PRIORIDADES } from '../../models/demanda.js';
import Induccion from '../../models/induccion.js';
import Usuario from '../../models/usuario.js';
import { DIAS } from '../../lib/fechas.js';
import { sedeEfectiva, puedeSede } from '../../lib/scope.js';

// Factoría: convierte un modelo (all/find/create/update/remove) en handlers HTTP.
function makeResource(model) {
  return {
    list: async (req, res) => res.json(await model.all()),
    get: async (req, res) => {
      const row = await model.find(req.params.id);
      if (!row) return res.status(404).json({ error: 'No existe el registro.' });
      res.json(row);
    },
    create: async (req, res) => {
      try {
        const r = await model.create(req.body);
        res.status(201).json({ id: r.lastInsertRowid });
      } catch (e) {
        res.status(400).json({ error: e.message });
      }
    },
    update: async (req, res) => {
      try {
        await model.update(req.params.id, req.body);
        res.json({ ok: true });
      } catch (e) {
        res.status(400).json({ error: e.message });
      }
    },
    remove: async (req, res) => {
      try {
        await model.remove(req.params.id);
        res.json({ ok: true });
      } catch {
        res.status(409).json({ error: 'No se puede eliminar: tiene registros asociados.' });
      }
    },
  };
}

export const catalogos = {
  sedes: makeResource(Sede),
  areas: makeResource(Area),
  roles: makeResource(Rol),
  jornadas: makeResource(Jornada),
  demanda: makeResource(Demanda),
  inducciones: makeResource(Induccion),
};

// Opciones compartidas para los <select> de los formularios (sedes/usuarios por scope).
export async function opciones(req, res) {
  res.json({
    areas: (await Area.all()).map((a) => ({ value: a.id, label: a.nombre })),
    sedes: (await Sede.activas()).filter((s) => puedeSede(req, s.id)).map((s) => ({ value: s.id, label: s.nombre })),
    roles: (await Rol.all()).map((r) => ({ value: r.id, label: `${r.area} · ${r.nombre}` })),
    usuarios: (await Usuario.listar(sedeEfectiva(req, null))).map((u) => ({ value: u.id, label: `${u.nombre} · ${u.rol}` })),
    dias: DIAS.map((d, i) => ({ value: i, label: d })),
    prioridades: PRIORIDADES.map((p) => ({ value: p, label: p })),
  });
}

export default { catalogos, opciones };
