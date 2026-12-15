import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarTurnoManual } from '../src/lib/restricciones.js';

const sinRestr = { restriccion_tipo: 'NINGUNA', restriccion_turno: null };
const F = '2026-11-16'; // lunes

test('validarTurnoManual: turno válido pasa', () => {
  assert.equal(validarTurnoManual(sinRestr, [], F, '10:00', '16:00').ok, true);
});

test('validarTurnoManual: fin <= inicio se rechaza', () => {
  const r = validarTurnoManual(sinRestr, [], F, '16:00', '10:00');
  assert.equal(r.ok, false);
});

test('validarTurnoManual: turno fijo de mañana rechaza tarde-noche', () => {
  const u = { restriccion_tipo: 'FIJO_MANANA', restriccion_turno: null };
  assert.equal(validarTurnoManual(u, [], F, '17:00', '22:00').ok, false);
  assert.equal(validarTurnoManual(u, [], F, '08:00', '14:00').ok, true);
});

test('validarTurnoManual: vacaciones aprobadas bloquean el día', () => {
  const restr = [{ tipo: 'VACACIONES', estado: 'APROBADA', fecha_inicio: '2026-11-16', fecha_fin: '2026-11-22', activa: 1 }];
  assert.equal(validarTurnoManual(sinRestr, restr, F, '10:00', '16:00').ok, false);
});

test('validarTurnoManual: franja no disponible recorta y rechaza fuera de ella', () => {
  // No disponible 14:00–22:00 ese lunes (diaSemana 0) → ventana queda 0..14.
  const restr = [{ tipo: 'FRANJA_NO_DISPONIBLE', dias_semana: '0', hora_inicio: '14:00', hora_fin: '22:00', activa: 1 }];
  assert.equal(validarTurnoManual(sinRestr, restr, F, '16:00', '20:00').ok, false);
  assert.equal(validarTurnoManual(sinRestr, restr, F, '08:00', '13:00').ok, true);
});
