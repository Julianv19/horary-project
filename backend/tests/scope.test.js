import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esGeneral, sedeEfectiva, puedeSede } from '../src/lib/scope.js';

const general = { cuenta: { es_admin: 1, sede_id: null } };
const deSede2 = { cuenta: { es_admin: 1, sede_id: 2 } };

test('sedeEfectiva: la cuenta de sede ignora lo pedido y usa SIEMPRE su sede', () => {
  assert.equal(sedeEfectiva(deSede2, 5), 2);
  assert.equal(sedeEfectiva(deSede2, undefined), 2);
  assert.equal(sedeEfectiva(deSede2, ''), 2);
});

test('sedeEfectiva: el admin general usa la sede pedida (o null)', () => {
  assert.equal(sedeEfectiva(general, 5), 5);
  assert.equal(sedeEfectiva(general, ''), null);
  assert.equal(sedeEfectiva(general, undefined), null);
});

test('puedeSede: la cuenta de sede solo puede la suya; la general, cualquiera', () => {
  assert.equal(puedeSede(deSede2, 2), true);
  assert.equal(puedeSede(deSede2, 3), false);
  assert.equal(puedeSede(general, 99), true);
});

test('esGeneral distingue general de admin de sede', () => {
  assert.equal(esGeneral(general), true);
  assert.equal(esGeneral(deSede2), false);
});
