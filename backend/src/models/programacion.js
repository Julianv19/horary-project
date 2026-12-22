// Modelo: programación semanal y sus turnos.
import db from '../config/db.js';

export const Programacion = {
  async find(sedeId, semanaInicio) {
    return db.prepare(
      'SELECT * FROM programacion WHERE sede_id = ? AND semana_inicio = ?'
    ).get(sedeId, semanaInicio);
  },

  async findOrCreate(sedeId, semanaInicio) {
    let p = await this.find(sedeId, semanaInicio);
    if (!p) {
      const r = await db.prepare(
        'INSERT INTO programacion (sede_id, semana_inicio) VALUES (?, ?)'
      ).run(sedeId, semanaInicio);
      p = await db.prepare('SELECT * FROM programacion WHERE id = ?').get(r.lastInsertRowid);
    }
    return p;
  },

  async listarPorSede(sedeId) {
    return db.prepare(
      'SELECT * FROM programacion WHERE sede_id = ? ORDER BY semana_inicio DESC'
    ).all(sedeId);
  },

  async setEstado(id, estado) {
    return db.prepare('UPDATE programacion SET estado = ? WHERE id = ?').run(estado, id);
  },

  async turnosDeUsuario(programacionId, usuarioId) {
    return db.prepare(
      'SELECT * FROM turno WHERE programacion_id = ? AND usuario_id = ? ORDER BY fecha, orden'
    ).all(programacionId, usuarioId);
  },

  async limpiarTurnos(programacionId) {
    return db.prepare('DELETE FROM turno WHERE programacion_id = ?').run(programacionId);
  },

  async eliminarTurnosUsuarioFecha(programacionId, usuarioId, fecha) {
    return db.prepare(
      'DELETE FROM turno WHERE programacion_id = ? AND usuario_id = ? AND fecha = ?'
    ).run(programacionId, usuarioId, fecha);
  },

  // Un turno con la sede de su programación y la sede del colaborador (para guardas).
  async turnoPorId(id) {
    return db.prepare(`
      SELECT tu.*, p.sede_id AS prog_sede_id, p.estado AS prog_estado, p.semana_inicio AS prog_semana, u.sede_id AS usuario_sede_id
      FROM turno tu
      JOIN programacion p ON p.id = tu.programacion_id
      JOIN usuario u ON u.id = tu.usuario_id
      WHERE tu.id = ?
    `).get(id);
  },

  // Edición manual de un turno existente (marca editado_manual = 1).
  async actualizarTurno(id, { usuario_id, fecha, hora_inicio, hora_fin }) {
    return db.prepare(`
      UPDATE turno SET usuario_id = ?, fecha = ?, hora_inicio = ?, hora_fin = ?, editado_manual = 1
      WHERE id = ?
    `).run(usuario_id, fecha, hora_inicio, hora_fin, id);
  },

  async eliminarTurno(id) {
    return db.prepare('DELETE FROM turno WHERE id = ?').run(id);
  },

  // Alta manual de un turno (marca editado_manual = 1).
  async agregarTurnoManual(t) {
    return db.prepare(`
      INSERT INTO turno (programacion_id, usuario_id, fecha, hora_inicio, hora_fin, orden, editado_manual)
      VALUES (?, ?, ?, ?, ?, 0, 1)
    `).run(t.programacion_id, t.usuario_id, t.fecha, t.hora_inicio, t.hora_fin);
  },

  async insertarTurno(t) {
    return db.prepare(`
      INSERT INTO turno (programacion_id, usuario_id, fecha, hora_inicio, hora_fin, orden)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(t.programacion_id, t.usuario_id, t.fecha, t.hora_inicio, t.hora_fin, t.orden ?? 0);
  },

  // Inserta todos los turnos en una sola consulta (evita N idas y vueltas).
  // shortcut: límite de ~65535 parámetros de Postgres (~10900 turnos); de sobra para una semana.
  async insertarTurnos(programacionId, turnos) {
    if (!turnos.length) return { changes: 0 };
    const valores = turnos.map(() => '(?, ?, ?, ?, ?, ?, ?)').join(', ');
    const params = [];
    for (const t of turnos) params.push(programacionId, t.usuario_id, t.fecha, t.hora_inicio, t.hora_fin, t.orden ?? 0, t.cubre_barra ?? 0);
    return db.prepare(
      `INSERT INTO turno (programacion_id, usuario_id, fecha, hora_inicio, hora_fin, orden, cubre_barra) VALUES ${valores}`
    ).run(...params);
  },

  // Turnos de una programación con detalle de usuario/rol/área/jornada.
  async turnosConDetalle(programacionId) {
    return db.prepare(`
      SELECT  tu.*, u.nombre AS usuario,
              rol.nombre AS rol, rol.color AS rol_color,
              area.nombre AS area, area.orden AS area_orden,
              jt.codigo AS jornada_codigo
      FROM turno tu
      JOIN usuario u ON u.id = tu.usuario_id
      JOIN rol  ON rol.id = u.rol_id
      JOIN area ON area.id = rol.area_id
      JOIN jornada_tipo jt ON jt.id = u.jornada_tipo_id
      WHERE tu.programacion_id = ?
      ORDER BY area.orden, rol.nombre, u.nombre, tu.fecha, tu.orden
    `).all(programacionId);
  },
};

export default Programacion;
