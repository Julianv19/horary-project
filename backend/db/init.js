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
