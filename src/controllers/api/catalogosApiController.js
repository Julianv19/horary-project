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

// Factoría: convierte un modelo (all/find/create/update/remove) en handlers HTTP.
function makeResource(model) {
  return {
    list: (req, res) => res.json(model.all()),
    get: (req, res) => {
      const row = model.find(req.params.id);
      if (!row) return res.status(404).json({ error: 'No existe el registro.' });
      res.json(row);
    },
    create: (req, res) => {
      try {
        const r = model.create(req.body);
        res.status(201).json({ id: r.lastInsertRowid });
      } catch (e) {
        res.status(400).json({ error: e.message });
      }
    },
    update: (req, res) => {
      try {
        model.update(req.params.id, req.body);
        res.json({ ok: true });
      } catch (e) {
        res.status(400).json({ error: e.message });
      }
    },
    remove: (req, res) => {
      try {
        model.remove(req.params.id);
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

// Opciones compartidas para los <select> de los formularios.
export function opciones(req, res) {
  res.json({
    areas: Area.all().map((a) => ({ value: a.id, label: a.nombre })),
    sedes: Sede.activas().map((s) => ({ value: s.id, label: s.nombre })),
    roles: Rol.all().map((r) => ({ value: r.id, label: `${r.area} · ${r.nombre}` })),
    usuarios: Usuario.listar().map((u) => ({ value: u.id, label: `${u.nombre} · ${u.rol}` })),
    dias: DIAS.map((d, i) => ({ value: i, label: d })),
    prioridades: PRIORIDADES.map((p) => ({ value: p, label: p })),
  });
}

export default { catalogos, opciones };
