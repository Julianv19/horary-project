// =====================================================================
//  init.js  —  Crea el esquema en Postgres (Neon) a partir de schema.sql + seed.sql
//  Uso:
//    node db/init.js            aplica schema y, si no hay datos, el seed
//    node db/init.js --reset    borra el esquema público y lo recrea desde cero
//  Requiere DATABASE_URL en el entorno (.env).
// =====================================================================
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import db, { pool } from '../src/config/db.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const reset = process.argv.includes('--reset');
const schemaSql = readFileSync(resolve(__dirname, 'schema.sql'), 'utf8');
const seedSql = readFileSync(resolve(__dirname, 'seed.sql'), 'utf8');

try {
  if (reset) {
    console.log('🗑  Borrando el esquema público...');
    await db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  }

  console.log('📐 Aplicando esquema (schema.sql)...');
  await db.exec(schemaSql);

  const { total } = await db.prepare('SELECT COUNT(*) AS total FROM sede').get();
  if (total === 0) {
    console.log('🌱 Cargando datos de ejemplo (seed.sql)...');
    await db.exec(seedSql);
  } else {
    console.log('ℹ  La base ya contiene datos; se omite el seed.');
  }

  // Cuentas de acceso (idempotente): admin + una por colaborador.
  console.log('🔑 Sembrando cuentas de acceso...');
  const { hashPassword } = await import('../src/lib/password.js');
  const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12) || 'user';
  const insCuenta = (username, hash, esAdmin, usuarioId, nombre) =>
    db.prepare(
      'INSERT INTO cuenta (username, password_hash, es_admin, usuario_id, nombre) VALUES (?, ?, ?, ?, ?) ON CONFLICT (username) DO NOTHING'
    ).run(username, hash, esAdmin, usuarioId, nombre);

  await insCuenta('admin', hashPassword('admin123'), 1, null, 'Administrador');
  const sinCuenta = await db.prepare(
    'SELECT u.id, u.nombre FROM usuario u WHERE u.id NOT IN (SELECT usuario_id FROM cuenta WHERE usuario_id IS NOT NULL)'
  ).all();
  for (const u of sinCuenta) {
    await insCuenta(`${slug(u.nombre.split(' ')[0])}.${u.id}`, hashPassword('clave123'), 0, u.id, u.nombre);
  }

  const resumen = {
    sedes: (await db.prepare('SELECT COUNT(*) AS n FROM sede').get()).n,
    areas: (await db.prepare('SELECT COUNT(*) AS n FROM area').get()).n,
    roles: (await db.prepare('SELECT COUNT(*) AS n FROM rol').get()).n,
    jornadas: (await db.prepare('SELECT COUNT(*) AS n FROM jornada_tipo').get()).n,
    usuarios: (await db.prepare('SELECT COUNT(*) AS n FROM usuario').get()).n,
  };
  console.log('✅ Base de datos lista.');
  console.table(resumen);
} finally {
  await pool.end();
}
