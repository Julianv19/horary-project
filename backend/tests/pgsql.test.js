import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toPg, withReturning } from '../src/config/pgsql.js';

test('toPg: traduce ? a $1,$2,... en orden', () => {
  assert.equal(toPg('WHERE a = ? AND b = ?'), 'WHERE a = $1 AND b = $2');
  assert.equal(toPg('SELECT 1'), 'SELECT 1');
  assert.equal(toPg('VALUES (?, ?, ?)'), 'VALUES ($1, $2, $3)');
});

test('withReturning: añade RETURNING id solo a INSERT sin RETURNING', () => {
  assert.equal(withReturning('INSERT INTO sede (nombre) VALUES (?)'), 'INSERT INTO sede (nombre) VALUES (?) RETURNING id');
  assert.equal(withReturning('insert into sede (n) values (?)'), 'insert into sede (n) values (?) RETURNING id');
  assert.equal(withReturning('UPDATE sede SET nombre = ?'), 'UPDATE sede SET nombre = ?');
  assert.equal(withReturning('DELETE FROM sede WHERE id = ?'), 'DELETE FROM sede WHERE id = ?');
  assert.equal(withReturning('INSERT INTO x VALUES (?) RETURNING id'), 'INSERT INTO x VALUES (?) RETURNING id');
});
