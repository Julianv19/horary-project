// =====================================================================
//  importVentas.js — Lee un archivo de ventas (.xlsx/.csv), detecta sus
//  columnas, sugiere un mapeo a los campos del sistema y valida/normaliza
//  las filas antes de importar. No asume un formato fijo (cada POS exporta
//  distinto): el administrador confirma el mapeo.
// =====================================================================
import ExcelJS from 'exceljs';

// Campos del sistema y sinónimos de cabecera (normalizados) para autodetección.
export const CAMPOS = ['fecha', 'hora', 'valor', 'pedidos', 'producto', 'categoria', 'canal', 'pedido_ref'];
const SINONIMOS = {
  fecha: ['fecha', 'date', 'dia', 'day'],
  hora: ['hora', 'hour', 'time', 'franja', 'horario'],
  valor: ['valor', 'venta', 'ventas', 'importe', 'total', 'monto', 'amount', 'price', 'ingreso'],
  pedidos: ['pedidos', 'pedido', 'ordenes', 'orders', 'transacciones', 'tickets', 'cantidad', 'nro', 'numpedidos'],
  producto: ['producto', 'item', 'articulo', 'product', 'plato', 'sku'],
  categoria: ['categoria', 'category', 'grupo', 'familia', 'linea'],
  canal: ['canal', 'channel', 'origen', 'medio', 'plataforma'],
  pedido_ref: ['id', 'pedidoid', 'orderid', 'ticket', 'factura', 'folio', 'referencia', 'ref'],
};

const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Valor de celda exceljs -> primitivo legible.
function celda(v) {
  if (v == null) return '';
  if (v instanceof Date) return v;
  if (typeof v === 'object') return v.text ?? v.result ?? v.hyperlink ?? '';
  return v;
}

// Lee el archivo -> { headers:[...], rows:[{header: valor}] }.
export async function parseBuffer(buffer, filename = '') {
  const esCsv = /\.csv$/i.test(filename) || (!/\.xlsx$/i.test(filename) && buffer.slice(0, 4).toString('utf8') !== 'PK\u0003\u0004');
  if (esCsv) return parseCsv(buffer.toString('utf8'));

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const ws = wb.worksheets[0];
  if (!ws) return { headers: [], rows: [] };
  const headers = (ws.getRow(1).values || []).slice(1).map((v) => String(celda(v)).trim());
  const rows = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const obj = {};
    headers.forEach((h, i) => { if (h) obj[h] = celda(row.getCell(i + 1).value); });
    rows.push(obj);
  });
  return { headers, rows };
}

// CSV mínimo con comillas; separador autodetectado (';' o ',').
function parseCsv(texto) {
  const limpio = texto.replace(/^﻿/, '');
  const lineas = limpio.split(/\r?\n/).filter((l) => l.length > 0);
  if (!lineas.length) return { headers: [], rows: [] };
  const sep = (lineas[0].match(/;/g) || []).length >= (lineas[0].match(/,/g) || []).length ? ';' : ',';
  const parseLinea = (l) => {
    const out = []; let cur = ''; let q = false;
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (q) { if (c === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true;
      else if (c === sep) { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out.map((s) => s.trim());
  };
  const headers = parseLinea(lineas[0]);
  const rows = lineas.slice(1).map((l) => {
    const vals = parseLinea(l); const obj = {};
    headers.forEach((h, i) => { if (h) obj[h] = vals[i] ?? ''; });
    return obj;
  });
  return { headers, rows };
}

// Sugerir mapeo campo -> cabecera a partir de los nombres de columna.
export function detectarMapeo(headers) {
  const mapeo = {};
  const usadas = new Set();
  for (const campo of CAMPOS) {
    const syn = SINONIMOS[campo];
    let elegida = null;
    for (const h of headers) {
      if (usadas.has(h)) continue;
      const n = norm(h);
      if (syn.some((s) => n === s) || syn.some((s) => n.includes(s))) { elegida = h; break; }
    }
    mapeo[campo] = elegida;
    if (elegida) usadas.add(elegida);
  }
  return mapeo;
}

// --- Normalizadores ---------------------------------------------------
export function parseFecha(v) {
  if (v instanceof Date && !isNaN(v)) return v.toISOString().slice(0, 10);
  const s = String(v ?? '').trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/); // YYYY-MM-DD
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/); // DD/MM/YYYY (es)
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return null;
}

export function parseNumero(v) {
  if (typeof v === 'number') return v;
  let s = String(v ?? '').trim().replace(/[^\d.,-]/g, '');
  if (!s) return null;
  const coma = s.includes(','), punto = s.includes('.');
  if (coma && punto) {
    // El último separador es el decimal; el otro, de miles.
    s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (coma) {
    s = /,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (punto && (s.split('.').length - 1) > 1) {
    s = s.replace(/\./g, ''); // varios puntos = separador de miles (es)
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function parseHora(v) {
  const s = String(v ?? '').trim();
  if (!s) return null;
  const m = s.match(/^(\d{1,2})(?::\d{2})?/);
  if (!m) return null;
  const h = Number(m[1]);
  return h >= 0 && h <= 23 ? h : null;
}

// Valida y normaliza filas según el mapeo. Devuelve filas listas + errores/avisos.
export function validarFilas(rows, mapeo) {
  if (!mapeo.fecha) return { ok: false, errores: [{ fila: 0, campo: 'fecha', motivo: 'Debes mapear la columna de fecha.' }], avisos: [], filas: [], total: rows.length, validas: 0 };
  const get = (row, campo) => (mapeo[campo] ? row[mapeo[campo]] : undefined);

  const filas = []; const errores = []; const avisos = [];
  const vistos = new Set();
  rows.forEach((row, i) => {
    const nFila = i + 2; // +1 cabecera, +1 base-1
    const fecha = parseFecha(get(row, 'fecha'));
    if (!fecha) { errores.push({ fila: nFila, campo: 'fecha', motivo: `Fecha inválida: "${get(row, 'fecha') ?? ''}"` }); return; }
    const valor = mapeo.valor ? parseNumero(get(row, 'valor')) : null;
    const pedidos = mapeo.pedidos ? parseNumero(get(row, 'pedidos')) : null;
    if (mapeo.valor && get(row, 'valor') !== '' && get(row, 'valor') != null && valor === null) errores.push({ fila: nFila, campo: 'valor', motivo: `Valor no numérico: "${get(row, 'valor')}"` });
    if (mapeo.pedidos && get(row, 'pedidos') !== '' && get(row, 'pedidos') != null && pedidos === null) errores.push({ fila: nFila, campo: 'pedidos', motivo: `Pedidos no numérico: "${get(row, 'pedidos')}"` });
    if (valor != null && valor < 0) avisos.push({ fila: nFila, campo: 'valor', motivo: 'Valor negativo' });
    if (pedidos != null && pedidos < 0) avisos.push({ fila: nFila, campo: 'pedidos', motivo: 'Pedidos negativo' });
    if (valor == null && pedidos == null) avisos.push({ fila: nFila, campo: 'valor', motivo: 'Fila sin valor ni pedidos' });

    const hora = mapeo.hora ? parseHora(get(row, 'hora')) : null;
    const pedido_ref = mapeo.pedido_ref ? String(get(row, 'pedido_ref') ?? '').trim() || null : null;
    const clave = pedido_ref || `${fecha}|${hora ?? ''}|${valor ?? ''}|${pedidos ?? ''}`;
    if (vistos.has(clave)) { avisos.push({ fila: nFila, campo: 'pedido_ref', motivo: 'Posible duplicado' }); }
    vistos.add(clave);

    filas.push({
      fecha, hora, valor, pedidos: pedidos == null ? null : Math.round(pedidos),
      producto: mapeo.producto ? String(get(row, 'producto') ?? '').trim() || null : null,
      categoria: mapeo.categoria ? String(get(row, 'categoria') ?? '').trim() || null : null,
      canal: mapeo.canal ? String(get(row, 'canal') ?? '').trim() || null : null,
      pedido_ref,
    });
  });

  // Solo las filas con fecha válida entran; las de error se descartan al importar.
  return { ok: errores.length === 0, errores, avisos, filas, total: rows.length, validas: filas.length };
}

export default { parseBuffer, detectarMapeo, validarFilas, parseFecha, parseNumero, parseHora, CAMPOS };
