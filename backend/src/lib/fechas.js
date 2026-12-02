// Utilidades de fechas y horas (trabajamos en UTC para evitar desfases).
// Convención de día de la semana: 0=Lunes ... 6=Domingo.

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export function parseYMD(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toYMD(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(date, n) {
  const d = new Date(date.getTime());
  d.setUTCDate(d.getUTCDate() + n);
  return d;
}

// Índice 0=Lunes..6=Domingo a partir de un Date.
export function diaSemanaLunes0(date) {
  return (date.getUTCDay() + 6) % 7;
}

// Devuelve el lunes (YYYY-MM-DD) de la semana que contiene la fecha dada.
export function lunesDe(fechaStr) {
  const d = parseYMD(fechaStr);
  return toYMD(addDays(d, -diaSemanaLunes0(d)));
}

// Array de 7 fechas 'YYYY-MM-DD' empezando en el lunes dado.
export function fechasSemana(lunesStr) {
  const base = parseYMD(lunesStr);
  return Array.from({ length: 7 }, (_, i) => toYMD(addDays(base, i)));
}

// Festivos de Colombia, calculados (no hace falta mantener listas por año).
// Fijos + Ley Emiliani (se trasladan al lunes siguiente) + Semana Santa.
function domingoPascua(anio) {
  // Algoritmo de Meeus/Butcher (calendario gregoriano).
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(anio, mes - 1, dia));
}
const sigLunes = (date) => addDays(date, (1 - date.getUTCDay() + 7) % 7); // ese día si ya es lunes

function festivosDe(anio) {
  const out = new Set();
  const add = (date) => out.add(toYMD(date));
  const fijo = (mes, dia) => add(new Date(Date.UTC(anio, mes - 1, dia)));
  const emiliani = (mes, dia) => add(sigLunes(new Date(Date.UTC(anio, mes - 1, dia))));

  fijo(1, 1); fijo(5, 1); fijo(7, 20); fijo(8, 7); fijo(12, 8); fijo(12, 25);
  emiliani(1, 6); emiliani(3, 19); emiliani(6, 29); emiliani(8, 15);
  emiliani(10, 12); emiliani(11, 1); emiliani(11, 11);

  const p = domingoPascua(anio);
  add(addDays(p, -3));           // Jueves Santo
  add(addDays(p, -2));           // Viernes Santo
  add(sigLunes(addDays(p, 39))); // Ascensión del Señor
  add(sigLunes(addDays(p, 60))); // Corpus Christi
  add(sigLunes(addDays(p, 68))); // Sagrado Corazón
  return out;
}

const cachePorAnio = new Map();
export function esFestivo(ymd) {
  const anio = Number(ymd.slice(0, 4));
  if (!cachePorAnio.has(anio)) cachePorAnio.set(anio, festivosDe(anio));
  return cachePorAnio.get(anio).has(ymd);
}

// '10:00' -> 10 ; '21:30' -> 21.5
export function horaANumero(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h + (m || 0) / 60;
}

// 10 -> '10:00'
export function numeroAHora(n) {
  const h = Math.floor(n);
  const m = Math.round((n - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export default { DIAS, parseYMD, toYMD, addDays, diaSemanaLunes0, lunesDe, fechasSemana, horaANumero, numeroAHora };
