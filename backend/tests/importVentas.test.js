import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectarMapeo, validarFilas, parseFecha, parseNumero, parseHora } from '../src/lib/importVentas.js';

test('detectarMapeo asocia cabeceras por sinónimos', () => {
  const m = detectarMapeo(['Fecha', 'Hora venta', 'Total $', 'N° Pedidos', 'Categoría', 'Canal', 'ID Pedido']);
  assert.equal(m.fecha, 'Fecha');
  assert.equal(m.valor, 'Total $');
  assert.equal(m.pedidos, 'N° Pedidos');
  assert.equal(m.categoria, 'Categoría');
  assert.equal(m.canal, 'Canal');
});

test('parseFecha, parseNumero y parseHora normalizan formatos', () => {
  assert.equal(parseFecha('2026-12-07'), '2026-12-07');
  assert.equal(parseFecha('07/12/2026'), '2026-12-07');
  assert.equal(parseFecha('no es fecha'), null);
  assert.equal(parseNumero('$ 8.000.000'), 8000000); // miles con punto (es)
  assert.equal(parseNumero('44.444,50'), 44444.5);
  assert.equal(parseNumero('1,234.56'), 1234.56);
  assert.equal(parseNumero('180'), 180);
  assert.equal(parseHora('18:30'), 18);
  assert.equal(parseHora('25'), null);
});

test('validarFilas valida, normaliza y detecta errores/duplicados', () => {
  const mapeo = { fecha: 'Fecha', hora: 'Hora', valor: 'Valor', pedidos: 'Pedidos', pedido_ref: 'ID' };
  const rows = [
    { Fecha: '07/12/2026', Hora: '18', Valor: '8.000.000', Pedidos: '180', ID: 'A1' },
    { Fecha: 'mal', Hora: '10', Valor: '100', Pedidos: '2', ID: 'A2' },      // fecha inválida -> error, descartada
    { Fecha: '2026-12-08', Hora: '10', Valor: 'abc', Pedidos: '2', ID: 'A3' }, // valor no numérico -> error (fila entra con valor null)
    { Fecha: '07/12/2026', Hora: '18', Valor: '8.000.000', Pedidos: '180', ID: 'A1' }, // duplicado -> aviso
  ];
  const r = validarFilas(rows, mapeo);
  assert.equal(r.total, 4);
  assert.equal(r.validas, 3);
  assert.ok(r.errores.some((e) => e.campo === 'fecha'));
  assert.ok(r.errores.some((e) => e.campo === 'valor'));
  assert.ok(r.avisos.some((a) => a.motivo === 'Posible duplicado'));
  assert.equal(r.filas[0].valor, 8000000);
  assert.equal(r.filas[0].fecha, '2026-12-07');
  assert.equal(r.filas[0].pedidos, 180);
});

test('validarFilas exige mapear la columna de fecha', () => {
  const r = validarFilas([{ a: 1 }], {});
  assert.equal(r.ok, false);
  assert.match(r.errores[0].motivo, /fecha/i);
});
