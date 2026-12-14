// =====================================================================
//  demandaApiController — demanda operativa por sede (CRUD con scope).
//  Es dato operativo de cada sede: un admin de sede gestiona la suya.
// =====================================================================
import Demanda from '../../models/demanda.js';
import { sedeEfectiva, puedeSede } from '../../lib/scope.js';

export async function list(req, res) {
  res.json((await Demanda.all()).filter((d) => puedeSede(req, d.sede_id)));
}

export async function get(req, res) {
  const d = await Demanda.find(req.params.id);
  if (!d) return res.status(404).json({ error: 'No existe el registro.' });
  if (!puedeSede(req, d.sede_id)) return res.status(403).json({ error: 'No autorizado para esta sede.' });
  res.json(d);
}

export async function create(req, res) {
  try {
    const propia = req.cuenta?.sede_id;
    if (propia) req.body.sede_id = propia;              // un admin de sede solo crea en la suya
    const r = await Demanda.create(req.body);
    res.status(201).json({ id: r.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function update(req, res) {
  try {
    const actual = await Demanda.find(req.params.id);
    if (!actual) return res.status(404).json({ error: 'No existe el registro.' });
    if (!puedeSede(req, actual.sede_id)) return res.status(403).json({ error: 'No autorizado para esta sede.' });
    const propia = req.cuenta?.sede_id;
    if (propia) req.body.sede_id = propia;
    await Demanda.update(req.params.id, req.body);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function remove(req, res) {
  const d = await Demanda.find(req.params.id);
  if (!d) return res.status(404).json({ error: 'No existe el registro.' });
  if (!puedeSede(req, d.sede_id)) return res.status(403).json({ error: 'No autorizado para esta sede.' });
  await Demanda.remove(req.params.id);
  res.json({ ok: true });
}

export default { list, get, create, update, remove };
