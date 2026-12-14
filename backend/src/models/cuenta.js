// Modelo: cuentas de acceso (admin o colaborador).
import db from '../config/db.js';
import { verifyPassword, hashPassword } from '../lib/password.js';

export const Cuenta = {
  async find(id) {
    return db.prepare('SELECT * FROM cuenta WHERE id = ?').get(id);
  },

  async findByUsername(username) {
    return db.prepare('SELECT * FROM cuenta WHERE username = ?').get(username);
  },

  // Devuelve la cuenta si las credenciales son válidas, o null.
  async autenticar(username, password) {
    const c = await this.findByUsername(String(username || '').trim());
    if (!c) return null;
    return verifyPassword(password, c.password_hash) ? c : null;
  },

  // --- Gestión de administradores (solo el admin general) ---
  async listarAdmins() {
    return db.prepare(`
      SELECT c.id, c.username, c.nombre, c.sede_id, sede.nombre AS sede
      FROM cuenta c
      LEFT JOIN sede ON sede.id = c.sede_id
      WHERE c.es_admin = 1
      ORDER BY (c.sede_id IS NULL) DESC, sede.nombre, c.username
    `).all();
  },

  async contarGenerales() {
    return (await db.prepare('SELECT COUNT(*) AS n FROM cuenta WHERE es_admin = 1 AND sede_id IS NULL').get()).n;
  },

  async crearAdmin({ username, password, nombre, sede_id }) {
    return db.prepare(
      'INSERT INTO cuenta (username, password_hash, es_admin, nombre, sede_id) VALUES (?, ?, 1, ?, ?)'
    ).run(String(username).trim(), hashPassword(password), nombre?.trim() || null, sede_id ? Number(sede_id) : null);
  },

  // La contraseña solo se cambia si viene (reset opcional).
  async actualizarAdmin(id, { username, nombre, sede_id, password }) {
    const sede = sede_id ? Number(sede_id) : null;
    if (password) {
      return db.prepare('UPDATE cuenta SET username=?, nombre=?, sede_id=?, password_hash=? WHERE id=? AND es_admin=1')
        .run(String(username).trim(), nombre?.trim() || null, sede, hashPassword(password), id);
    }
    return db.prepare('UPDATE cuenta SET username=?, nombre=?, sede_id=? WHERE id=? AND es_admin=1')
      .run(String(username).trim(), nombre?.trim() || null, sede, id);
  },

  async eliminarAdmin(id) {
    return db.prepare('DELETE FROM cuenta WHERE id = ? AND es_admin = 1').run(id);
  },
};

export default Cuenta;
