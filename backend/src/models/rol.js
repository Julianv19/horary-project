// Modelo CRUD: rol
import db from '../config/db.js';

// Número opcional: '' / null / no numérico -> null.
const numOrNull = (v) => {
  if (v === '' || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export const Rol = {
  async all() {
    return db.prepare(`
      SELECT rol.*, area.nombre AS area
      FROM rol JOIN area ON area.id = rol.area_id
      ORDER BY area.orden, rol.nombre
    `).all();
  },
  async find(id) {
    return db.prepare('SELECT * FROM rol WHERE id = ?').get(id);
  },
  async create(d) {
    return db.prepare(
      'INSERT INTO rol (nombre, area_id, color, pedidos_hora) VALUES (?, ?, ?, ?)'
    ).run(d.nombre?.trim(), Number(d.area_id), d.color?.trim() || '#cccccc', numOrNull(d.pedidos_hora));
  },
  async update(id, d) {
    return db.prepare(
      'UPDATE rol SET nombre = ?, area_id = ?, color = ?, pedidos_hora = ? WHERE id = ?'
    ).run(d.nombre?.trim(), Number(d.area_id), d.color?.trim() || '#cccccc', numOrNull(d.pedidos_hora), id);
  },
  async remove(id) {
    return db.prepare('DELETE FROM rol WHERE id = ?').run(id);
  },
};

export default Rol;
