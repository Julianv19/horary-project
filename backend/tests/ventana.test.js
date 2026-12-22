import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mejorVentana, diasPermitidos, partirJornada, tieneValle, reforzarBarra } from '../src/services/aforoService.js';
import { esFestivo } from '../src/lib/fechas.js';

test('esFestivo: festivos de Colombia (fijos, Ley Emiliani y Semana Santa)', () => {
  assert.ok(esFestivo('2026-01-01'));   // Año Nuevo (fijo)
  assert.ok(esFestivo('2026-01-12'));   // Reyes, trasladado al lunes
  assert.ok(esFestivo('2026-04-03'));   // Viernes Santo
  assert.ok(esFestivo('2027-03-26'));   // Viernes Santo 2027
  assert.ok(!esFestivo('2026-01-02'));  // día normal
});

test('diasPermitidos: fin de semana = Mié, Vie, Sáb, Dom (+ Lunes si festivo)', () => {
  assert.deepEqual(diasPermitidos({ dias_trabajo: 2 }), [2, 4, 5, 6]);
  assert.deepEqual(diasPermitidos({ dias_trabajo: 2 }, true), [0, 2, 4, 5, 6]);
  assert.deepEqual(diasPermitidos({ dias_trabajo: 6 }), [0, 1, 2, 3, 4, 5, 6]);
});

// Sin demanda por hora, los colaboradores de un mismo rol deben escalonarse:
// pares abren (desde la apertura) e impares cierran (desde el final).
test('mejorVentana escalona open/close cuando no hay demanda', () => {
  const open = 10, close = 22, L = 6, rem = {};
  assert.equal(mejorVentana(open, close, L, rem, 0).start, 10); // abre
  assert.equal(mejorVentana(open, close, L, rem, 1).start, 16); // cierra (close - L)
  assert.equal(mejorVentana(open, close, L, rem, 2).start, 11);
  assert.equal(mejorVentana(open, close, L, rem, 3).start, 15);
});

// `rot` (día + semana) alterna el lado sin cambiar el escalonado: un mismo
// colaborador (nth fijo) abre unos días y cierra otros (rotación justa).
test('mejorVentana rota abrir/cerrar por día sin alterar el escalonado', () => {
  const open = 10, close = 22, L = 6, rem = {};
  assert.equal(mejorVentana(open, close, L, rem, 0, 0).start, 10); // par+rot par → abre
  assert.equal(mejorVentana(open, close, L, rem, 0, 1).start, 16); // par+rot impar → cierra
  assert.equal(mejorVentana(open, close, L, rem, 0, 2).start, 10); // vuelve a abrir
  // El paso del escalonado sale de nth, no de rot:
  assert.equal(mejorVentana(open, close, L, rem, 2, 0).start, 11); // abre, paso 1
  assert.equal(mejorVentana(open, close, L, rem, 2, 1).start, 15); // cierra, paso 1
});

// Turno partido: dos bloques (almuerzo + noche) con hueco en la tarde.
test('partirJornada divide en dos bloques con hueco y conserva las horas', () => {
  const b = partirJornada(10, 22, 7, {}, 0, 0); // jornada 7h, apertura 10, cierre 22
  assert.equal(b.bloques.length, 2);
  assert.equal(b.bloques[0].len + b.bloques[1].len, 7, 'las horas totales se conservan');
  assert.ok(b.bloques[1].start - (b.bloques[0].start + b.bloques[0].len) >= 1, 'hay hueco real en la tarde');
});

test('partirJornada no parte si la jornada es corta o el día estrecho', () => {
  assert.equal(partirJornada(10, 22, 3, {}, 0, 0), null); // < 4h
  assert.equal(partirJornada(10, 16, 6, {}, 0, 0), null); // ventana de 6h (< 8)
});

// Refuerzo de barra: un apto cubre el tramo que el titular no toca.
test('reforzarBarra: el apto cubre la apertura de barra cuando el titular cierra', () => {
  const dia = [
    { usuario_id: 1, hora_inicio: '15:00', hora_fin: '22:00', orden: 0 }, // titular cierra
    { usuario_id: 2, hora_inicio: '10:00', hora_fin: '18:00', orden: 0 }, // apto abre
  ];
  const avisos = reforzarBarra(dia, new Set([1]), [2], 10, 22);
  assert.equal(avisos.length, 0, 'no debe quedar barra sin cubrir');
  const barra = dia.find((t) => t.cubre_barra);
  assert.equal(barra.usuario_id, 2);
  assert.equal(barra.hora_inicio, '10:00');
  assert.equal(barra.hora_fin, '15:00'); // hasta que llega el titular
  // el resto del turno del apto sigue con su rol normal
  assert.ok(dia.some((t) => t.usuario_id === 2 && !t.cubre_barra && t.hora_inicio === '15:00'));
});

test('reforzarBarra: avisa cuando el titular descansa y nadie cubre el cierre', () => {
  const dia = [{ usuario_id: 2, hora_inicio: '10:00', hora_fin: '18:00', orden: 0 }]; // apto, titular descansa
  const avisos = reforzarBarra(dia, new Set(), [2], 10, 22);
  assert.ok(dia.some((t) => t.usuario_id === 2 && t.cubre_barra && t.hora_inicio === '10:00' && t.hora_fin === '18:00'));
  assert.deepEqual(avisos, [[18, 22]], 'el cierre 18–22 queda sin cubrir');
});

// tieneValle distingue demanda bimodal (parte) de un solo pico (no parte).
test('tieneValle: true con dos picos y valle, false con un solo pico', () => {
  const bimodal = { 11: 5, 12: 5, 13: 5, 14: 1, 15: 0, 16: 0, 17: 1, 18: 5, 19: 5, 20: 5 };
  assert.equal(tieneValle(bimodal, 10, 22), true);
  // un solo pico sostenido (como la operación real): sin valle interior
  const unimodal = { 10: 2, 11: 3, 12: 3, 13: 3, 14: 4, 15: 5, 16: 4, 17: 2, 18: 2, 19: 2, 20: 2, 21: 1 };
  assert.equal(tieneValle(unimodal, 10, 22), false);
  assert.equal(tieneValle({}, 10, 22), false); // sin demanda
});

// El motor parte por demanda: con dos picos (almuerzo y noche) y valle en medio,
// dos bloques cubren más demanda que un bloque único contiguo.
test('demanda bimodal: partir cubre más que un bloque único', () => {
  const rem = { 11: 5, 12: 5, 13: 5, 14: 1, 15: 0, 16: 0, 17: 0, 18: 1, 19: 5, 20: 5, 21: 5 };
  const unico = mejorVentana(10, 22, 7, rem, 0, 0);
  const part = partirJornada(10, 22, 7, rem, 0, 0);
  assert.ok(part.score > (unico.score ?? 0), `partido ${part.score} debe cubrir más que único ${unico.score}`);
});

// Demanda plana (o sin demanda): no conviene partir (mismo score) → bloque único.
test('demanda plana: partir no cubre más que un bloque único', () => {
  const unico = mejorVentana(10, 22, 7, {}, 0, 0);
  const part = partirJornada(10, 22, 7, {}, 0, 0);
  assert.ok(part.score <= (unico.score ?? 0), 'sin picos, partir no mejora la cobertura');
});

// La demanda por hora manda por encima del escalonado.
test('mejorVentana prioriza la demanda sobre el escalonado', () => {
  const rem = { 18: 5, 19: 5, 20: 5 }; // demanda fuerte en la tarde
  const s = mejorVentana(10, 22, 6, rem, 0).start; // nth par querría abrir, pero la demanda está en la tarde
  assert.ok(s >= 15, `la ventana debería cubrir la demanda de la tarde, dio ${s}`);
});
