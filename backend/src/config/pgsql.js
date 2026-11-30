// Helpers puros para adaptar el SQL estilo SQLite (placeholders ?) a Postgres.
// Separados de db.js para poder probarlos sin abrir una conexión.

// Traduce los placeholders posicionales ? -> $1, $2, ... de Postgres.
export function toPg(sql) {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

// Todas las tablas tienen columna id: a un INSERT sin RETURNING le añadimos
// RETURNING id para poder exponer lastInsertRowid como hacía node:sqlite.
export function withReturning(sql) {
  return /^\s*insert\b/i.test(sql) && !/\breturning\b/i.test(sql) ? `${sql} RETURNING id` : sql;
}
