// =====================================================================
//  ventasApiController — Importación de histórico de ventas (infra FASE 5).
//  Flujo: analizar (detectar columnas) -> importar con confirmar=false
//  (previsualizar errores) -> importar con confirmar=true (guardar).
// =====================================================================
import Venta from '../../models/venta.js';
import { parseBuffer, detectarMapeo, validarFilas, CAMPOS } from '../../lib/importVentas.js';
import { sedeEfectiva, puedeSede } from '../../lib/scope.js';

export async function analizar(req, res) {
  if (!req.file) return res.status(400).json({ error: 'Sube un archivo .xlsx o .csv.' });
  try {
    const { headers, rows } = await parseBuffer(req.file.buffer, req.file.originalname);
    if (!headers.length) return res.status(400).json({ error: 'No se detectaron columnas en el archivo.' });
    res.json({
      archivo: req.file.originalname,
      campos: CAMPOS,
      headers,
      mapeoSugerido: detectarMapeo(headers),
      totalFilas: rows.length,
      muestra: rows.slice(0, 5),
    });
  } catch (e) {
    res.status(400).json({ error: 'No se pudo leer el archivo: ' + e.message });
  }
}

export async function importar(req, res) {
  if (!req.file) return res.status(400).json({ error: 'Sube un archivo .xlsx o .csv.' });
  let mapeo;
  try { mapeo = JSON.parse(req.body.mapeo || '{}'); } catch { return res.status(400).json({ error: 'Mapeo inválido.' }); }
  const sedeId = sedeEfectiva(req, req.body.sede_id);
  const confirmar = req.body.confirmar === 'true';
  const forzar = req.body.forzar === 'true';

  try {
    const { rows } = await parseBuffer(req.file.buffer, req.file.originalname);
    const val = validarFilas(rows, mapeo);

    // Previsualización: valida y muestra errores sin escribir en BD.
    if (!confirmar) {
      return res.json({ preview: true, total: val.total, validas: val.validas, nErrores: val.errores.length, nAvisos: val.avisos.length, errores: val.errores.slice(0, 100), avisos: val.avisos.slice(0, 100) });
    }

    if (!val.filas.length) return res.status(422).json({ error: 'No hay filas válidas para importar.', total: val.total, errores: val.errores.slice(0, 100) });
    if (!val.ok && !forzar) return res.status(422).json({ error: 'Hay errores en los datos. Corrígelos o marca "importar de todas formas".', nErrores: val.errores.length, errores: val.errores.slice(0, 100) });

    const impId = await Venta.crearImportacion({ sede_id: sedeId, archivo: req.file.originalname, filas: val.filas.length, mapeo });
    const insertadas = await Venta.insertarLote(impId, sedeId, val.filas);
    res.json({ ok: true, importacion_id: impId, insertadas, descartadas: val.total - val.validas, avisos: val.avisos.length });
  } catch (e) {
    res.status(400).json({ error: 'No se pudo importar: ' + e.message });
  }
}

export async function listar(req, res) {
  const sede = sedeEfectiva(req, null);
  res.json({ importaciones: await Venta.listarImportaciones(sede), resumen: await Venta.resumen(sede) });
}

export async function eliminar(req, res) {
  const imp = await Venta.buscarImportacion(req.params.id);
  if (!imp) return res.status(404).json({ error: 'No existe la importación.' });
  if (!puedeSede(req, imp.sede_id)) return res.status(403).json({ error: 'No autorizado para esta sede.' });
  await Venta.eliminarImportacion(req.params.id);
  res.json({ ok: true });
}

export default { analizar, importar, listar, eliminar };
