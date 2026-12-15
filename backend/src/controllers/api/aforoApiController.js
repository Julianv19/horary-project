// =====================================================================
//  aforoApiController — Motor de aforo (horario semanal) para el SPA
// =====================================================================
import Sede from '../../models/sede.js';
import Programacion from '../../models/programacion.js';
import Usuario from '../../models/usuario.js';
import Restriccion from '../../models/restriccion.js';
import * as aforo from '../../services/aforoService.js';
import { lunesDe, toYMD, parseYMD, addDays } from '../../lib/fechas.js';
import { validarTurnoManual } from '../../lib/restricciones.js';
import { documento } from '../../lib/csv.js';
import { bufferAforo } from '../../lib/excel.js';
import { sedeEfectiva, puedeSede } from '../../lib/scope.js';

// Comprueba que la fecha cae en la semana (lunes..domingo) de esa programación.
const enSemana = (semana, fecha) => fecha >= semana && fecha <= toYMD(addDays(parseYMD(semana), 6));

const semanaPorDefecto = () => lunesDe(toYMD(new Date()));

export async function index(req, res) {
  const sedes = (await Sede.activas()).filter((s) => puedeSede(req, s.id));
  const sedeId = sedeEfectiva(req, req.query.sede) ?? (sedes[0]?.id ?? null);
  const semana = req.query.semana ? lunesDe(req.query.semana) : semanaPorDefecto();
  res.json({
    sedes: sedes.map((s) => ({ id: s.id, nombre: s.nombre })),
    sedeId,
    semana,
    programaciones: sedeId ? await Programacion.listarPorSede(sedeId) : [],
  });
}

export async function reporte(req, res) {
  const sedes = (await Sede.activas()).filter((s) => puedeSede(req, s.id));
  const sedeId = sedeEfectiva(req, req.query.sede) ?? (sedes[0]?.id ?? null);
  const semana = req.query.semana ? lunesDe(req.query.semana) : semanaPorDefecto();
  const sede = await Sede.find(sedeId);
  const data = await aforo.reporte(sedeId, semana);
  const validacion = data ? await aforo.validar(sedeId, semana) : null;
  res.json({
    sedes: sedes.map((s) => ({ id: s.id, nombre: s.nombre })),
    sede: sede ? { id: sede.id, nombre: sede.nombre } : null,
    sedeId,
    semana,
    data,
    validacion,
  });
}

export async function generar(req, res) {
  const sedeId = sedeEfectiva(req, req.body.sede_id);
  const semana = lunesDe(req.body.semana);
  // Quincena (15 días) = 2 semanas consecutivas; cada una respeta su jornada semanal.
  const semanas = Number(req.body.dias) === 15
    ? [semana, toYMD(addDays(parseYMD(semana), 7))]
    : [semana];
  for (const s of semanas) {
    const ex = await Programacion.find(sedeId, s);
    if (ex && ex.estado === 'PUBLICADA') {
      return res.status(409).json({ error: `La semana del ${s} está publicada. Despublícala antes de regenerar.` });
    }
  }
  try {
    let totalTurnos = 0;
    for (const s of semanas) {
      const r = await aforo.generar(sedeId, s, { rotarDomingos: !!req.body.rotarDomingos });
      totalTurnos += r.totalTurnos;
    }
    res.json({ ok: true, totalTurnos, semana, semanas });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function publicar(req, res) {
  const sedeId = sedeEfectiva(req, req.body.sede_id);
  const semana = lunesDe(req.body.semana);
  const estado = req.body.estado === 'PUBLICADA' ? 'PUBLICADA' : 'BORRADOR';
  if (estado === 'PUBLICADA') {
    const { obligatorias } = await aforo.validar(sedeId, semana);
    if (obligatorias > 0) {
      return res.status(409).json({ error: `No se puede publicar: hay ${obligatorias} conflicto(s) obligatorio(s) por resolver.` });
    }
  }
  const prog = await Programacion.find(sedeId, semana);
  if (prog) await Programacion.setEstado(prog.id, estado);
  res.json({ ok: true, estado });
}

export async function exportCsv(req, res) {
  const sedeId = sedeEfectiva(req, req.query.sede);
  const semana = lunesDe(req.query.semana);
  const sede = await Sede.find(sedeId);
  const data = await aforo.reporte(sedeId, semana);
  if (!data) return res.status(404).json({ error: 'No hay horario generado para exportar.' });

  const diasCortos = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const estadoTxt = { ok: 'OK', bajo: 'Bajo', alto: 'Alto' };
  const rows = [];
  rows.push(['Horario semanal', sede ? sede.nombre : '']);
  rows.push(['Semana (lunes)', semana]);
  rows.push([]);
  rows.push(['HORAS POR COLABORADOR']);
  rows.push(['Colaborador', 'Rol', 'Jornada', ...diasCortos, 'Semana', 'Estado']);
  for (const c of data.colaboradores) {
    const celdas = c.dias.map((d) => (d.trabaja ? d.horas : (d.ausencia ? d.ausencia.slice(0, 3) : 'D')));
    rows.push([c.nombre, c.rol, c.jornada_codigo, ...celdas, c.horasSemana, estadoTxt[c.estadoJornada] || '']);
  }
  rows.push([]);
  rows.push(['COBERTURA POR HORA (asignado/requerido)']);
  for (const dd of data.porDia) {
    if (!dd.abierto) continue;
    rows.push([`${dd.nombre} ${dd.fecha}`]);
    rows.push(['Área', ...dd.horas]);
    for (const fa of dd.filasArea) {
      rows.push([fa.area, ...fa.asignado.map((a, i) => `${a}/${fa.requerido[i]}`)]);
    }
    rows.push(['TOTAL', ...dd.totalAsignado.map((a, i) => `${a}/${dd.totalRequerido[i]}`)]);
    rows.push([]);
  }
  const nombre = `horario_${(sede ? sede.nombre : 'sede').replace(/\s+/g, '_')}_${semana}.csv`;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
  res.send(documento(rows));
}

export async function exportXlsx(req, res) {
  const sedeId = sedeEfectiva(req, req.query.sede);
  const semana = lunesDe(req.query.semana);
  const sede = await Sede.find(sedeId);
  const data = await aforo.reporte(sedeId, semana);
  if (!data) return res.status(404).json({ error: 'No hay horario generado para exportar.' });

  const buf = await bufferAforo(sede, semana, data);
  const nombre = `horario_${(sede ? sede.nombre : 'sede').replace(/\s+/g, '_')}_${semana}.xlsx`;
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
  res.send(Buffer.from(buf));
}

// ---- Edición manual de turnos --------------------------------------
// Valida colaborador, sede y restricciones obligatorias; el turno queda
// marcado editado_manual = 1. No se puede editar una programación publicada.

// Carga el colaborador y valida sede + restricciones para el turno pedido.
async function validarColaboradorTurno(req, sedeId, { usuario_id, fecha, hora_inicio, hora_fin }) {
  const usuario = await Usuario.find(Number(usuario_id));
  if (!usuario || !puedeSede(req, usuario.sede_id)) return { error: 403, msg: 'Colaborador fuera de tu alcance.' };
  if (usuario.sede_id !== sedeId) return { error: 400, msg: 'El colaborador no pertenece a esta sede.' };
  const restr = await Restriccion.porUsuario(usuario.id);
  const v = validarTurnoManual(usuario, restr, fecha, hora_inicio, hora_fin);
  if (!v.ok) return { error: 400, msg: v.error };
  return { usuario };
}

export async function crearTurno(req, res) {
  const sedeId = sedeEfectiva(req, req.body.sede_id);
  const semana = lunesDe(req.body.semana);
  const { usuario_id, fecha, hora_inicio, hora_fin } = req.body;
  if (!usuario_id || !fecha || !hora_inicio || !hora_fin) return res.status(400).json({ error: 'Faltan datos del turno.' });
  if (!enSemana(semana, fecha)) return res.status(400).json({ error: 'La fecha no pertenece a esa semana.' });
  const prog = await Programacion.find(sedeId, semana);
  if (!prog) return res.status(404).json({ error: 'No hay horario generado para esa semana.' });
  if (prog.estado === 'PUBLICADA') return res.status(409).json({ error: 'La semana está publicada. Despublícala antes de editar.' });
  const chk = await validarColaboradorTurno(req, sedeId, { usuario_id, fecha, hora_inicio, hora_fin });
  if (chk.error) return res.status(chk.error).json({ error: chk.msg });
  await Programacion.agregarTurnoManual({ programacion_id: prog.id, usuario_id: Number(usuario_id), fecha, hora_inicio, hora_fin });
  res.json({ ok: true });
}

export async function editarTurno(req, res) {
  const t = await Programacion.turnoPorId(Number(req.params.id));
  if (!t) return res.status(404).json({ error: 'Turno no encontrado.' });
  if (!puedeSede(req, t.prog_sede_id)) return res.status(403).json({ error: 'Turno fuera de tu alcance.' });
  if (t.prog_estado === 'PUBLICADA') return res.status(409).json({ error: 'La semana está publicada. Despublícala antes de editar.' });
  const usuario_id = req.body.usuario_id ?? t.usuario_id;
  const fecha = req.body.fecha ?? t.fecha;
  const hora_inicio = req.body.hora_inicio ?? t.hora_inicio;
  const hora_fin = req.body.hora_fin ?? t.hora_fin;
  if (!enSemana(t.prog_semana, fecha)) return res.status(400).json({ error: 'La fecha no pertenece a esa semana.' });
  const chk = await validarColaboradorTurno(req, t.prog_sede_id, { usuario_id, fecha, hora_inicio, hora_fin });
  if (chk.error) return res.status(chk.error).json({ error: chk.msg });
  await Programacion.actualizarTurno(t.id, { usuario_id: Number(usuario_id), fecha, hora_inicio, hora_fin });
  res.json({ ok: true });
}

export async function eliminarTurno(req, res) {
  const t = await Programacion.turnoPorId(Number(req.params.id));
  if (!t) return res.status(404).json({ error: 'Turno no encontrado.' });
  if (!puedeSede(req, t.prog_sede_id)) return res.status(403).json({ error: 'Turno fuera de tu alcance.' });
  if (t.prog_estado === 'PUBLICADA') return res.status(409).json({ error: 'La semana está publicada. Despublícala antes de editar.' });
  await Programacion.eliminarTurno(t.id);
  res.json({ ok: true });
}

export default { index, reporte, generar, publicar, exportCsv, exportXlsx, crearTurno, editarTurno, eliminarTurno };
