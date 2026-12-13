// =====================================================================
//  excel.js — Genera el horario semanal como libro .xlsx (estilo planilla
//  operativa): una hoja por día (áreas → personas, subtotales y totales
//  por hora, colores por rol), más Resumen de horas y Cobertura por día.
//  Usa los datos de aforoService.reporte() tal cual.
// =====================================================================
import ExcelJS from 'exceljs';

const MARCA = { brand: 'FFE26A4D', brandDark: 'FFB8503C', amber: 'FFF3B64C', amberSoft: 'FFFBEFD9', cream: 'FFFDF8F0', ink: 'FF2B2A33', line: 'FFE7E2D8', band: 'FFEFECE4', teal: 'FF0F8A66' };

// '#639922' | '639922' | 'abc' -> 'FF639922' (ARGB). Gris si no es válido.
function argb(hex, fallback = 'FF8A8A8A') {
  if (!hex) return fallback;
  let h = String(hex).replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return /^[0-9a-fA-F]{6}$/.test(h) ? 'FF' + h.toUpperCase() : fallback;
}

// Texto blanco o tinta según la luminancia del fondo (contraste legible).
function onColor(argbHex) {
  const h = argbHex.slice(2);
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? MARCA.ink : 'FFFFFFFF';
}

const BORDE = { top: { style: 'thin', color: { argb: MARCA.line } }, left: { style: 'thin', color: { argb: MARCA.line } }, bottom: { style: 'thin', color: { argb: MARCA.line } }, right: { style: 'thin', color: { argb: MARCA.line } } };

function fill(cell, argbHex) {
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argbHex } };
}

// Construye el libro completo y devuelve el Buffer .xlsx.
export async function bufferAforo(sede, semana, data) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Turnia';
  wb.created = new Date();
  const sedeNombre = sede?.nombre || 'Sede';

  for (const dd of data.porDia) {
    if (!dd.abierto) continue;
    hojaDia(wb, sedeNombre, dd);
  }
  hojaResumen(wb, sedeNombre, semana, data.colaboradores);
  hojaCobertura(wb, sedeNombre, data);

  // Si todos los días están cerrados, al menos deja una hoja informativa.
  if (wb.worksheets.length === 0) wb.addWorksheet('Sin datos');
  return wb.xlsx.writeBuffer();
}

function hojaDia(wb, sedeNombre, dd) {
  const horas = dd.horas;
  const nCols = 4 + horas.length + 1; // Resp | Nombre | Jornada | Descanso | horas | T.H
  const colTH = nCols;
  const ws = wb.addWorksheet(`${dd.nombre.slice(0, 3)} ${dd.fecha.slice(5)}`, {
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 } },
    views: [{ state: 'frozen', xSplit: 4, ySplit: 4 }],
  });

  ws.getColumn(1).width = 24; ws.getColumn(2).width = 26; ws.getColumn(3).width = 10; ws.getColumn(4).width = 12;
  for (let i = 0; i < horas.length; i++) ws.getColumn(5 + i).width = 4.6;
  ws.getColumn(colTH).width = 6.5;

  // Título de marca
  ws.mergeCells(1, 1, 1, nCols);
  const t1 = ws.getCell(1, 1);
  t1.value = 'Turnia · Horario semanal';
  t1.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  t1.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  fill(t1, MARCA.brand);
  ws.getRow(1).height = 24;

  // Sede · día · fecha
  ws.mergeCells(2, 1, 2, nCols);
  const t2 = ws.getCell(2, 1);
  t2.value = `${sedeNombre}  ·  ${dd.nombre} ${dd.fecha}` + (dd.apertura ? `  (${dd.apertura}–${dd.cierre})` : '');
  t2.font = { bold: true, size: 11, color: { argb: MARCA.ink } };
  t2.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  fill(t2, MARCA.cream);
  ws.getRow(2).height = 18;

  // Cabecera de columnas (fila 4; la 3 queda de aire)
  const head = ['Responsabilidad', 'Nombre', 'Jornada', 'Descanso', ...horas.map((h) => `${h}h`), 'T.H'];
  const hr = ws.getRow(4);
  head.forEach((v, i) => {
    const cell = hr.getCell(i + 1);
    cell.value = v;
    cell.font = { bold: true, size: 9, color: { argb: MARCA.ink } };
    cell.alignment = { vertical: 'middle', horizontal: i < 4 ? 'left' : 'center', wrapText: false };
    fill(cell, MARCA.amber);
    cell.border = BORDE;
  });
  hr.height = 18;

  let r = 5;
  const sumaHora = horas.map(() => 0);
  let granTotalHoras = 0;

  for (const g of dd.grupos) {
    // Banda de área
    ws.mergeCells(r, 1, r, nCols);
    const band = ws.getCell(r, 1);
    band.value = g.area;
    band.font = { bold: true, size: 10, color: { argb: MARCA.ink } };
    band.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    fill(band, MARCA.band);
    ws.getRow(r).height = 16;
    r++;

    let areaHoras = 0;
    for (const f of g.filas) {
      const color = argb(f.color);
      const row = ws.getRow(r);
      row.getCell(1).value = f.rol;
      row.getCell(2).value = f.nombre;
      row.getCell(3).value = f.jornada;
      row.getCell(4).value = '';
      horas.forEach((h, i) => {
        const cell = row.getCell(5 + i);
        if (f.marcas[i]) {
          cell.value = '';
          fill(cell, color);
          sumaHora[i] += 1;
        }
        cell.alignment = { horizontal: 'center' };
        cell.border = BORDE;
      });
      const th = row.getCell(colTH);
      th.value = f.horas;
      th.alignment = { horizontal: 'center' };
      th.font = { bold: true, size: 9 };
      for (let c = 1; c <= 4; c++) { row.getCell(c).border = BORDE; row.getCell(c).font = { size: 9 }; }
      th.border = BORDE;
      areaHoras += f.horas || 0;
      r++;
    }

    // Subtotal de área
    ws.mergeCells(r, 1, r, 4);
    const st = ws.getCell(r, 1);
    st.value = `TOTAL ${g.area}`;
    st.font = { bold: true, size: 9, color: { argb: MARCA.brandDark } };
    st.alignment = { horizontal: 'left', indent: 1 };
    fill(st, MARCA.amberSoft);
    const stRow = ws.getRow(r);
    horas.forEach((h, i) => {
      const cell = stRow.getCell(5 + i);
      cell.value = g.personasPorHora[i] || '';
      cell.font = { bold: true, size: 9 };
      cell.alignment = { horizontal: 'center' };
      fill(cell, MARCA.amberSoft);
      cell.border = BORDE;
    });
    const stTH = stRow.getCell(colTH);
    stTH.value = Math.round(areaHoras * 10) / 10;
    stTH.font = { bold: true, size: 9 };
    stTH.alignment = { horizontal: 'center' };
    fill(stTH, MARCA.amberSoft);
    stTH.border = BORDE;
    st.border = BORDE;
    granTotalHoras += areaHoras;
    r++;
  }

  // Total por hora (global del día)
  ws.mergeCells(r, 1, r, 4);
  const tg = ws.getCell(r, 1);
  tg.value = 'TOTAL POR HORA';
  tg.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
  tg.alignment = { horizontal: 'left', indent: 1 };
  fill(tg, MARCA.brand);
  const tgRow = ws.getRow(r);
  horas.forEach((h, i) => {
    const cell = tgRow.getCell(5 + i);
    cell.value = dd.totalAsignado[i] || '';
    cell.font = { bold: true, size: 9, color: { argb: 'FFFFFFFF' } };
    cell.alignment = { horizontal: 'center' };
    fill(cell, MARCA.brand);
    cell.border = BORDE;
  });
  const tgTH = tgRow.getCell(colTH);
  tgTH.value = Math.round(granTotalHoras * 10) / 10;
  tgTH.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
  tgTH.alignment = { horizontal: 'center' };
  fill(tgTH, MARCA.brand);
  tgTH.border = BORDE;
  tg.border = BORDE;
  r += 2;

  // Descansan / ausentes
  if (dd.descansan.length) {
    ws.mergeCells(r, 1, r, nCols);
    const d = ws.getCell(r, 1);
    const txt = dd.descansan.map((x) => (x.nota && x.nota !== 'Descanso' ? `${x.nombre} (${x.nota})` : x.nombre)).join(' · ');
    d.value = `Descansan: ${txt}`;
    d.font = { italic: true, size: 9, color: { argb: MARCA.ink } };
    d.alignment = { wrapText: true, vertical: 'top' };
    ws.getRow(r).height = 28;
  }
}

function hojaResumen(wb, sedeNombre, semana, colaboradores) {
  const ws = wb.addWorksheet('Resumen horas', { pageSetup: { orientation: 'landscape', fitToWidth: 1, fitToHeight: 0 }, views: [{ state: 'frozen', ySplit: 4 }] });
  const cols = [['Área', 20], ['Responsabilidad', 24], ['Nombre', 26], ['Jornada', 10], ['Horas semana', 14], ['Mín', 8], ['Máx', 8], ['Cumple', 10]];
  cols.forEach((c, i) => (ws.getColumn(i + 1).width = c[1]));

  ws.mergeCells(1, 1, 1, cols.length);
  const t1 = ws.getCell(1, 1);
  t1.value = 'Turnia · Resumen de horas semanales';
  t1.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  t1.alignment = { indent: 1, vertical: 'middle' };
  fill(t1, MARCA.brand);
  ws.getRow(1).height = 24;
  ws.mergeCells(2, 1, 2, cols.length);
  const t2 = ws.getCell(2, 1);
  t2.value = `${sedeNombre}  ·  Semana del ${semana}`;
  t2.font = { bold: true, size: 11 };
  t2.alignment = { indent: 1 };
  fill(t2, MARCA.cream);

  const hr = ws.getRow(4);
  cols.forEach((c, i) => {
    const cell = hr.getCell(i + 1);
    cell.value = c[0];
    cell.font = { bold: true, size: 9 };
    cell.alignment = { horizontal: i >= 4 ? 'center' : 'left' };
    fill(cell, MARCA.amber);
    cell.border = BORDE;
  });

  let r = 5;
  for (const c of colaboradores) {
    const row = ws.getRow(r);
    const vals = [c.area, c.rol, c.nombre, c.jornada_codigo, c.horasSemana, c.horas_sem_min ?? '—', c.horas_sem_max ?? '—', c.estadoJornada === 'ok' ? 'Sí' : 'No'];
    vals.forEach((v, i) => {
      const cell = row.getCell(i + 1);
      cell.value = v;
      cell.font = { size: 9 };
      cell.alignment = { horizontal: i >= 4 ? 'center' : 'left' };
      cell.border = BORDE;
    });
    if (c.estadoJornada !== 'ok') { const cm = row.getCell(8); cm.font = { size: 9, bold: true, color: { argb: MARCA.brandDark } }; }
    r++;
  }
}

function hojaCobertura(wb, sedeNombre, data) {
  const horas = data.horas;
  const nCols = 2 + horas.length;
  const ws = wb.addWorksheet('Cobertura', { pageSetup: { orientation: 'landscape', fitToWidth: 1, fitToHeight: 0 } });
  ws.getColumn(1).width = 16; ws.getColumn(2).width = 12;
  for (let i = 0; i < horas.length; i++) ws.getColumn(3 + i).width = 4.6;

  ws.mergeCells(1, 1, 1, nCols);
  const t1 = ws.getCell(1, 1);
  t1.value = 'Turnia · Cobertura por hora (asignado / requerido)';
  t1.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  t1.alignment = { indent: 1, vertical: 'middle' };
  fill(t1, MARCA.brand);
  ws.getRow(1).height = 24;

  let r = 3;
  for (const dd of data.porDia) {
    if (!dd.abierto) continue;
    ws.mergeCells(r, 1, r, nCols);
    const band = ws.getCell(r, 1);
    band.value = `${dd.nombre} · ${dd.fecha}`;
    band.font = { bold: true, size: 10 };
    fill(band, MARCA.band);
    r++;
    const hr = ws.getRow(r);
    hr.getCell(1).value = '';
    hr.getCell(2).value = '';
    horas.forEach((h, i) => {
      const cell = hr.getCell(3 + i);
      cell.value = `${h}h`;
      cell.font = { bold: true, size: 9 };
      cell.alignment = { horizontal: 'center' };
      fill(cell, MARCA.amber);
      cell.border = BORDE;
    });
    r++;
    // Asignado y requerido (índices del día coinciden con data.horas global).
    const req = data.coberturaReq[dd.dia] || {};
    const real = data.aforoReal[dd.dia] || {};
    for (const [label, src, color] of [['Asignado', real, null], ['Requerido', req, MARCA.cream]]) {
      const row = ws.getRow(r);
      const l = row.getCell(1); l.value = label; l.font = { bold: true, size: 9 };
      horas.forEach((h, i) => {
        const cell = row.getCell(3 + i);
        cell.value = src[h] || 0;
        cell.alignment = { horizontal: 'center' };
        cell.font = { size: 9 };
        if (color) fill(cell, color);
        cell.border = BORDE;
      });
      r++;
    }
    r++;
  }
}

export default { bufferAforo };
