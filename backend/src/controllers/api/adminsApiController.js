// =====================================================================
//  adminsApiController — Gestión de administradores (solo el admin general).
//  Un admin general (sede_id NULL) ve todo; uno con sede_id gestiona su sede.
// =====================================================================
import Cuenta from '../../models/cuenta.js';
import Sede from '../../models/sede.js';

export async function list(req, res) {
  res.json({
    admins: await Cuenta.listarAdmins(),
    sedes: (await Sede.activas()).map((s) => ({ id: s.id, nombre: s.nombre })),
    yoId: req.cuenta.id,
  });
}

export async function create(req, res) {
  try {
    const { username, password, nombre, sede_id } = req.body;
    if (!username?.trim() || !password) return res.status(400).json({ error: 'Usuario y contraseña son obligatorios.' });
    const r = await Cuenta.crearAdmin({ username, password, nombre, sede_id });
    res.status(201).json({ id: r.lastInsertRowid });
  } catch (e) {
    const dup = /unique|duplicate/i.test(e.message);
    res.status(400).json({ error: dup ? 'Ese usuario ya existe.' : e.message });
  }
}

export async function update(req, res) {
  const id = Number(req.params.id);
  const { username, password, nombre, sede_id } = req.body;
  if (!username?.trim()) return res.status(400).json({ error: 'El usuario es obligatorio.' });
  // No dejar que el admin general se quite a sí mismo el acceso total.
  if (id === req.cuenta.id && sede_id) return res.status(400).json({ error: 'No puedes asignarte una sede a ti mismo (perderías el acceso general).' });
  // No quedarse sin ningún admin general.
  if (sede_id && (await esUltimoGeneral(id))) return res.status(400).json({ error: 'Debe quedar al menos un administrador general.' });
  try {
    await Cuenta.actualizarAdmin(id, { username, password, nombre, sede_id });
    res.json({ ok: true });
  } catch (e) {
    const dup = /unique|duplicate/i.test(e.message);
    res.status(400).json({ error: dup ? 'Ese usuario ya existe.' : e.message });
  }
}

export async function remove(req, res) {
  const id = Number(req.params.id);
  if (id === req.cuenta.id) return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta.' });
  if (await esUltimoGeneral(id)) return res.status(400).json({ error: 'Debe quedar al menos un administrador general.' });
  await Cuenta.eliminarAdmin(id);
  res.json({ ok: true });
}

// ¿La cuenta id es general y es la única general que queda?
async function esUltimoGeneral(id) {
  const c = await Cuenta.find(id);
  if (!c || c.sede_id) return false; // no es general: quitarla no afecta
  return (await Cuenta.contarGenerales()) <= 1;
}

export default { list, create, update, remove };
