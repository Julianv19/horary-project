// Modelo CRUD: sede
import db from '../config/db.js';

export const Sede = {
  async all() {
    return db.prepare('SELECT * FROM sede ORDER BY nombre').all();
  },
  async activas() {
    return db.prepare('SELECT * FROM sede WHERE activo = 1 ORDER BY nombre').all();
  },
  async find(id) {
    return db.prepare('SELECT * FROM sede WHERE id = ?').get(id);
  },
  async create(d) {
    return db.prepare(
      'INSERT INTO sede (nombre, ciudad, activo) VALUES (?, ?, ?)'
    ).run(d.nombre?.trim(), d.ciudad?.trim() || null, d.activo ? 1 : 0);
  },
  async update(id, d) {
    return db.prepare(
      'UPDATE sede SET nombre = ?, ciudad = ?, activo = ? WHERE id = ?'
    ).run(d.nombre?.trim(), d.ciudad?.trim() || null, d.activo ? 1 : 0, id);
  },
  async remove(id) {
    return db.prepare('DELETE FROM sede WHERE id = ?').run(id);
  },
};

export default Sede;
