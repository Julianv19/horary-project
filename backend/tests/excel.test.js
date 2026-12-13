import { test } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { bufferAforo } from '../src/lib/excel.js';

// Datos mínimos con la forma de aforoService.reporte()
function fakeData() {
  const horas = [10, 11, 12];
  const diaCerrado = (dia) => ({ dia, nombre: 'Mar', fecha: '2026-12-08', abierto: false, horas, grupos: [], totalAsignado: [], descansan: [] });
  const porDia = Array.from({ length: 7 }, (_, d) => diaCerrado(d));
  porDia[0] = {
    dia: 0, nombre: 'Lunes', fecha: '2026-12-07', abierto: true, apertura: '10:00', cierre: '13:00', horas,
    grupos: [{
      area: 'COCINA',
      filas: [{ rol: 'AUX PRODUCCIÓN', nombre: 'Ana Ruiz', jornada: 'TC', color: '#1D9E75', marcas: [1, 1, ''], horas: 2 }],
      personasPorHora: [1, 1, 0],
    }],
    totalAsignado: [1, 1, 0],
    descansan: [{ nombre: 'Luis Gómez', nota: 'Descanso' }, { nombre: 'Eva Paz', nota: 'INCAPACIDAD' }],
  };
  return {
    horas,
    colaboradores: [
      { area: 'COCINA', rol: 'AUX PRODUCCIÓN', nombre: 'Ana Ruiz', jornada_codigo: 'TC', horasSemana: 40, horas_sem_min: 36, horas_sem_max: 46, estadoJornada: 'ok' },
      { area: 'COCINA', rol: 'AUX PRODUCCIÓN', nombre: 'Luis Gómez', jornada_codigo: 'JV', horasSemana: 20, horas_sem_min: 36, horas_sem_max: 46, estadoJornada: 'bajo' },
    ],
    coberturaReq: Array.from({ length: 7 }, (_, d) => (d === 0 ? { 10: 1, 11: 1 } : {})),
    aforoReal: Array.from({ length: 7 }, (_, d) => (d === 0 ? { 10: 1, 11: 1 } : {})),
    porDia,
  };
}

test('bufferAforo genera un .xlsx con hoja por día, resumen y cobertura', async () => {
  const buf = await bufferAforo({ nombre: 'Cable Plaza' }, '2026-12-07', fakeData());
  assert.ok(buf && buf.byteLength > 0, 'buffer no vacío');

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const nombres = wb.worksheets.map((w) => w.name);

  // Solo el día abierto genera hoja + las dos de resumen.
  assert.ok(nombres.some((n) => n.startsWith('Lun')), 'hoja del lunes');
  assert.ok(!nombres.some((n) => n.startsWith('Mar')), 'día cerrado no genera hoja');
  assert.ok(nombres.includes('Resumen horas'), 'hoja Resumen horas');
  assert.ok(nombres.includes('Cobertura'), 'hoja Cobertura');

  const dia = wb.worksheets.find((w) => w.name.startsWith('Lun'));
  assert.match(String(dia.getCell(1, 1).value), /Turnia/, 'título de marca');
  assert.equal(dia.getCell(4, 1).value, 'Responsabilidad', 'cabecera');
  assert.equal(dia.getCell(6, 2).value, 'Ana Ruiz', 'fila de persona');
  assert.equal(dia.getCell(6, 8).value, 2, 'total de horas (T.H) de la persona');
});
