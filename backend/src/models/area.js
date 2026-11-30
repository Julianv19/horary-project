// Modelo CRUD: area
import db from '../config/db.js';

export const Area = {
  async all() {
    return db.prepare('SELECT * FROM area ORDER BY orden, nombre').all();
  },
  async find(id) {
    return db.prepare('SELECT * FROM area WHERE id = ?').get(id);
  },
  async create(d) {
    return db.prepare(
      'INSERT INTO area (nombre, orden) VALUES (?, ?)'
    ).run(d.nombre?.trim(), Number(d.orden) || 0);
  },
  async update(id, d) {
    return db.prepare(
      'UPDATE area SET nombre = ?, orden = ? WHERE id = ?'
    ).run(d.nombre?.trim(), Number(d.orden) || 0, id);
  },
  async remove(id) {
    return db.prepare('DELETE FROM area WHERE id = ?').run(id);
  },
};

export default Area;
