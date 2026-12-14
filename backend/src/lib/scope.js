// =====================================================================
//  scope.js — Aislamiento por sede para administradores.
//  Una cuenta con sede_id solo ve/gestiona esa sede; sede_id NULL = general
//  (ve todas, comportamiento original).
// =====================================================================
import Usuario from '../models/usuario.js';

// true si la cuenta ve todas las sedes (admin general).
export const esGeneral = (req) => !req.cuenta?.sede_id;

// Sede efectiva de la petición: si la cuenta está atada a una sede, SIEMPRE esa
// (ignora cualquier sede pedida en query/body). Si es general, la pedida (o null).
export function sedeEfectiva(req, pedida) {
  const propia = req.cuenta?.sede_id;
  if (propia) return propia;
  return pedida != null && pedida !== '' ? Number(pedida) : null;
}

// ¿Puede esta cuenta tocar un recurso de la sede dada? General: siempre.
export function puedeSede(req, sedeDelRecurso) {
  const propia = req.cuenta?.sede_id;
  return !propia || Number(sedeDelRecurso) === propia;
}

// ¿Puede esta cuenta tocar un recurso de un colaborador dado? (una consulta).
export async function puedeUsuario(req, usuarioId) {
  const propia = req.cuenta?.sede_id;
  if (!propia) return true;
  const u = await Usuario.find(usuarioId);
  return !!u && Number(u.sede_id) === propia;
}

// Filtra filas (que exponen usuario_id) a las de la sede propia; general: sin filtro.
export async function filtrarPorUsuario(req, rows) {
  const propia = req.cuenta?.sede_id;
  if (!propia) return rows;
  const ids = new Set((await Usuario.listar(propia)).map((u) => u.id));
  return rows.filter((r) => ids.has(r.usuario_id));
}

// Middleware: solo el admin general (catálogos globales, patrones, gestión de admins).
export function requireGeneralAdmin(req, res, next) {
  if (!req.cuenta) return res.status(401).json({ error: 'No autenticado.' });
  if (!req.cuenta.es_admin) return res.status(403).json({ error: 'Solo administradores.' });
  if (req.cuenta.sede_id) return res.status(403).json({ error: 'Solo el administrador general.' });
  next();
}

export default { esGeneral, sedeEfectiva, puedeSede, requireGeneralAdmin };
