// Conexión a Postgres (Neon) con un shim que imita la API de node:sqlite usada
// por los modelos: prepare(sql).get/all/run (asíncronos) y exec(sql).
// No reescribimos el SQL de los modelos: toPg traduce los ? a $1,$2,...
import pg from 'pg';
import { env } from './env.js';
import { toPg, withReturning } from './pgsql.js';

// bigint (COUNT, etc.) como número en vez de string.
pg.types.setTypeParser(20, (v) => (v === null ? null : parseInt(v, 10)));

const local = /localhost|127\.0\.0\.1/.test(env.databaseUrl || '');
export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
  ssl: local ? false : { rejectUnauthorized: false }, // Neon exige TLS
});

export const db = {
  prepare(sql) {
    return {
      get: async (...params) => (await pool.query(toPg(sql), params)).rows[0],
      all: async (...params) => (await pool.query(toPg(sql), params)).rows,
      run: async (...params) => {
        const res = await pool.query(toPg(withReturning(sql)), params);
        return { changes: res.rowCount, lastInsertRowid: res.rows[0]?.id };
      },
    };
  },
  // SQL crudo (schema/seed, multi-sentencia). Sin parámetros.
  exec: (sql) => pool.query(sql),
};

process.on('SIGINT', async () => { await pool.end().catch(() => {}); process.exit(0); });
process.on('SIGTERM', async () => { await pool.end().catch(() => {}); process.exit(0); });

export default db;
