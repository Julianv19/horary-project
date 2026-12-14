// Modelo: histórico de ventas importado + registro de cada importación.
import db from '../config/db.js';

const COLS = ['importacion_id', 'sede_id', 'fecha', 'hora', 'valor', 'pedidos', 'producto', 'categoria', 'canal', 'pedido_ref'];

export const Venta = {
  async crearImportacion({ sede_id, archivo, filas, mapeo }) {
    const r = await db.prepare(
      `INSERT INTO venta_importacion (sede_id, archivo, filas, estado, mapeo) VALUES (?, ?, ?, ?, ?)`
    ).run(sede_id ? Number(sede_id) : null, archivo || null, Number(filas) || 0, 'IMPORTADA', mapeo ? JSON.stringify(mapeo) : null);
    return r.lastInsertRowid;
  },

  // Inserta en lotes (límite ~65535 params de Postgres; 10 cols → ~6500 filas).
  async insertarLote(importacionId, sedeId, filas) {
    const chunk = 1000;
    let total = 0;
    for (let i = 0; i < filas.length; i += chunk) {
      const parte = filas.slice(i, i + chunk);
      const ph = parte.map(() => `(${COLS.map(() => '?').join(', ')})`).join(', ');
      const vals = [];
      for (const f of parte) {
        vals.push(importacionId, sedeId ?? null, f.fecha, f.hora ?? null, f.valor ?? null, f.pedidos ?? null, f.producto ?? null, f.categoria ?? null, f.canal ?? null, f.pedido_ref ?? null);
      }
      await db.prepare(`INSERT INTO venta (${COLS.join(', ')}) VALUES ${ph}`).run(...vals);
      total += parte.length;
    }
    return total;
  },

  async listarImportaciones(sedeId = null) {
    const base = `
      SELECT vi.*, sede.nombre AS sede_nombre
      FROM venta_importacion vi
      LEFT JOIN sede ON sede.id = vi.sede_id
    `;
    if (sedeId) return db.prepare(base + ' WHERE vi.sede_id = ? ORDER BY vi.creado_en DESC').all(sedeId);
    return db.prepare(base + ' ORDER BY vi.creado_en DESC').all();
  },

  async buscarImportacion(id) {
    return db.prepare('SELECT * FROM venta_importacion WHERE id = ?').get(Number(id));
  },

  async eliminarImportacion(id) {
    return db.prepare('DELETE FROM venta_importacion WHERE id = ?').run(Number(id));
  },

  // Resumen mínimo: saber si hay datos y su rango (las predicciones vienen después).
  async resumen(sedeId = null) {
    if (sedeId) return db.prepare('SELECT COUNT(*) AS filas, MIN(fecha) AS desde, MAX(fecha) AS hasta FROM venta WHERE sede_id = ?').get(sedeId);
    return db.prepare('SELECT COUNT(*) AS filas, MIN(fecha) AS desde, MAX(fecha) AS hasta FROM venta').get();
  },
};

export default Venta;
