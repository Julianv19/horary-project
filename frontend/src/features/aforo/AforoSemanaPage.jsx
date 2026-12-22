// =====================================================================
//  AforoSemanaPage — vista del horario semanal generado:
//  resumen de horas, cobertura por hora, detalle por día y publicación.
// =====================================================================
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { aforoApi } from './aforoApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';
import EstadoBadge from '../../shared/components/Badge.jsx';
import ValidationPanel from '../../shared/components/ValidationPanel.jsx';

const DIAS_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

// Clase de color de una celda de cobertura según asignado vs. requerido.
function claseCobertura(real, req) {
  if (req === 0 && real === 0) return '';
  if (real < req) return 'cell--under';
  if (real > req) return 'cell--over';
  return 'cell--ok';
}

function CoberturaDia({ dia, horas, req, real }) {
  const hayDatos = horas.some((h) => (req[h] || 0) > 0 || (real[h] || 0) > 0);
  if (!hayDatos) return null;
  return (
    <div className="grid-block">
      <h4>{dia}</h4>
      <div className="grid-scroll">
        <table className="grid">
          <thead>
            <tr>
              <th className="grid__rowhead" />
              {horas.map((h) => (
                <th key={h}>{h}h</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th className="grid__rowhead">Requerido</th>
              {horas.map((h) => (
                <td key={h}>{req[h] || 0}</td>
              ))}
            </tr>
            <tr>
              <th className="grid__rowhead">Asignado</th>
              {horas.map((h) => {
                const r = real[h] || 0;
                const q = req[h] || 0;
                return (
                  <td key={h} className={`cell ${claseCobertura(r, q)}`}>
                    {r}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DetalleDia({ detalle, horas }) {
  if (!detalle || detalle.areas.length === 0) {
    return <p className="muted">Nadie asignado este día.</p>;
  }
  return (
    <div className="grid-scroll">
      <table className="grid grid--detalle">
        <thead>
          <tr>
            <th className="grid__rowhead">Colaborador</th>
            {horas.map((h) => (
              <th key={h}>{h}h</th>
            ))}
            <th>Horas</th>
          </tr>
        </thead>
        <tbody>
          {detalle.areas.map((area) => (
            <AreaBloque key={area.area} area={area} horas={horas} />
          ))}
          <tr className="grid__total">
            <th className="grid__rowhead">Total por hora</th>
            {horas.map((h) => (
              <td key={h}>{detalle.totalHora[h] || 0}</td>
            ))}
            <td>{detalle.totalHorasDia}</td>
          </tr>
        </tbody>
      </table>

      {detalle.descansan.length > 0 && (
        <p className="muted descansan">
          <strong>Descansan:</strong> {detalle.descansan.join(', ')}
        </p>
      )}
    </div>
  );
}

function AreaBloque({ area, horas }) {
  return (
    <>
      <tr className="grid__areahead">
        <th className="grid__rowhead">{area.area}</th>
        {horas.map((h) => (
          <td key={h}>{area.totalesHora[h] || ''}</td>
        ))}
        <td>{area.totalHorasArea}</td>
      </tr>
      {area.colaboradores.map((c) => (
        <tr key={c.nombre}>
          <th className="grid__rowhead grid__rowhead--colab">
            <span className="swatch" style={{ background: c.rol_color || '#ccc' }} /> {c.nombre}
            {c.editado && <span className="pill edit" title="Turno editado a mano"> ✎</span>}
            {c.cubreBarra && <span className="pill" title="Cubre barra (refuerzo)"> 🍹 barra</span>}
          </th>
          {horas.map((h) => {
            const m = c.marcas[h];
            return (
              <td key={h} className="cell">
                {m > 0 && (
                  <span
                    className={`hcell ${m === 0.5 ? 'hcell--half' : ''}`}
                    style={{ '--rol': c.rol_color || '#888' }}
                    title={m === 0.5 ? 'Media hora' : 'Hora completa'}
                  >
                    {m === 0.5 ? '0.5' : '1'}
                  </span>
                )}
              </td>
            );
          })}
          <td>{c.totalHoras}</td>
        </tr>
      ))}
    </>
  );
}

// Editor manual de los turnos de un día: cambiar colaborador/horas, eliminar
// (descanso) o añadir (asignación). La validación obligatoria vive en el backend.
function EditorDia({ fecha, turnos, colaboradores, sede, semana, publicada, onChange }) {
  const [error, setError] = useState('');
  const [ediciones, setEdiciones] = useState({});
  const [nuevo, setNuevo] = useState({ usuario_id: '', hora_inicio: '', hora_fin: '' });
  const [ocupado, setOcupado] = useState(false);

  const delDia = turnos.filter((t) => t.fecha === fecha);

  const correr = async (fn) => {
    setError('');
    setOcupado(true);
    try {
      await fn();
      setEdiciones({});
      setNuevo({ usuario_id: '', hora_inicio: '', hora_fin: '' });
      onChange();
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  if (publicada) {
    return <p className="muted">Vuelve el horario a borrador para editar los turnos.</p>;
  }

  const valorDe = (t) => ediciones[t.id] ?? { usuario_id: t.usuario_id, hora_inicio: t.hora_inicio, hora_fin: t.hora_fin };
  const setCampo = (id, campo, valor) =>
    setEdiciones((e) => ({ ...e, [id]: { ...valorDe(delDia.find((t) => t.id === id)), ...e[id], [campo]: valor } }));

  return (
    <div className="editor-dia">
      <h4>Editar turnos de este día</h4>
      {error && <Alert type="error">{error}</Alert>}
      <div className="grid-scroll">
        <table className="data-table">
          <thead>
            <tr><th>Colaborador</th><th>Entra</th><th>Sale</th><th /></tr>
          </thead>
          <tbody>
            {delDia.map((t) => {
              const v = valorDe(t);
              return (
                <tr key={t.id}>
                  <td>
                    <select value={v.usuario_id} onChange={(e) => setCampo(t.id, 'usuario_id', Number(e.target.value))}>
                      {colaboradores.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                    </select>
                    {t.editado && <span className="pill edit" title="Editado a mano"> ✎</span>}
                    {t.cubreBarra && <span className="pill" title="Cubre barra (refuerzo)"> 🍹</span>}
                  </td>
                  <td><input type="time" value={v.hora_inicio} onChange={(e) => setCampo(t.id, 'hora_inicio', e.target.value)} /></td>
                  <td><input type="time" value={v.hora_fin} onChange={(e) => setCampo(t.id, 'hora_fin', e.target.value)} /></td>
                  <td className="data-table__actions">
                    <Button variant="ghost" disabled={ocupado} onClick={() => correr(() => aforoApi.editarTurno(t.id, v))}>Guardar</Button>
                    <Button variant="ghost" disabled={ocupado} onClick={() => correr(() => aforoApi.eliminarTurno(t.id))}>Quitar</Button>
                  </td>
                </tr>
              );
            })}
            {delDia.length === 0 && (
              <tr><td colSpan={4} className="muted">Nadie asignado este día.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <form
        className="pre-form"
        onSubmit={(e) => {
          e.preventDefault();
          correr(() => aforoApi.crearTurno({ sede_id: Number(sede), semana, fecha, usuario_id: Number(nuevo.usuario_id), hora_inicio: nuevo.hora_inicio, hora_fin: nuevo.hora_fin }));
        }}
      >
        <select value={nuevo.usuario_id} onChange={(e) => setNuevo({ ...nuevo, usuario_id: e.target.value })} required>
          <option value="">Añadir colaborador…</option>
          {colaboradores.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
        <input type="time" value={nuevo.hora_inicio} onChange={(e) => setNuevo({ ...nuevo, hora_inicio: e.target.value })} required aria-label="Entra" />
        <input type="time" value={nuevo.hora_fin} onChange={(e) => setNuevo({ ...nuevo, hora_fin: e.target.value })} required aria-label="Sale" />
        <Button type="submit" variant="ghost" disabled={ocupado}>Añadir turno</Button>
      </form>
    </div>
  );
}

export default function AforoSemanaPage() {
  const [params, setParams] = useSearchParams();
  const [res, setRes] = useState(null);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [cargando, setCargando] = useState(true);
  const [diaActivo, setDiaActivo] = useState(0);

  const sede = params.get('sede') || '';
  const semana = params.get('semana') || '';

  const cargar = () => {
    setCargando(true);
    setError('');
    aforoApi
      .reporte(sede, semana)
      .then((d) => {
        setRes(d);
        if (!sede && d.sedeId) {
          setParams({ sede: String(d.sedeId), semana: d.semana }, { replace: true });
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sede, semana]);

  const cambiar = (patch) => {
    const next = { sede, semana, ...patch };
    setParams(next);
  };

  const publicar = async (estado) => {
    setError('');
    setAviso('');
    try {
      const r = await aforoApi.publicar({ sede_id: Number(res.sedeId), semana: res.semana, estado });
      setAviso(estado === 'PUBLICADA' ? 'Horario publicado.' : 'Horario vuelto a borrador.');
      cargar();
      return r;
    } catch (e) {
      setError(e.message);
    }
  };

  if (cargando) return <Spinner />;

  const sedes = res?.sedes ?? [];
  const data = res?.data ?? null;
  const estado = data?.programacion?.estado || 'BORRADOR';
  const obligatorias = res?.validacion?.obligatorias || 0;

  return (
    <div>
      <div className="page-hero">
        <h1>Horario semanal</h1>
        <p>
          {res?.sede?.nombre ? `${res.sede.nombre} · ` : ''}
          Semana del {res?.semana}
        </p>
      </div>

      <section className="card toolbar">
        <label className="field">
          <span>Sede</span>
          <select value={sede} onChange={(e) => cambiar({ sede: e.target.value })}>
            {sedes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Semana (lunes)</span>
          <input type="date" value={semana} onChange={(e) => cambiar({ semana: e.target.value })} />
        </label>
        <div className="toolbar__spacer" />
        <Link className="btn btn--ghost" to="/aforo">
          Generar
        </Link>
        {data && (
          <a className="btn" href={aforoApi.exportXlsxUrl(sede, semana)}>
            Exportar Excel
          </a>
        )}
      </section>

      {error && <Alert type="error">{error}</Alert>}
      {aviso && <Alert type="ok">{aviso}</Alert>}

      {!data ? (
        <Alert type="info">
          No hay horario generado para esta semana. <Link to="/aforo">Genera uno aquí.</Link>
        </Alert>
      ) : (
        <>
          <section className="card publish-bar">
            <div>
              Estado: <EstadoBadge estado={estado} />
            </div>
            <div className="publish-bar__actions">
              {estado === 'PUBLICADA' ? (
                <Button variant="ghost" onClick={() => publicar('BORRADOR')}>
                  Volver a borrador
                </Button>
              ) : (
                <Button onClick={() => publicar('PUBLICADA')} disabled={obligatorias > 0}>
                  Publicar
                </Button>
              )}
              {obligatorias > 0 && estado !== 'PUBLICADA' && (
                <span className="muted">Resuelve los conflictos obligatorios para publicar.</span>
              )}
            </div>
          </section>

          {data.avisosBarra?.length > 0 && (
            <Alert type="info">
              <strong>Barra sin cubrir:</strong>{' '}
              {data.avisosBarra
                .map((a) => `${data.diasSemana[data.fechas.indexOf(a.fecha)] || a.fecha} ${a.desde}–${a.hasta}`)
                .join(' · ')}
              . Marca a algún colaborador como «puede cubrir barra» o ajústalo a mano.
            </Alert>
          )}

          <section className="card">
            <h2>Validación</h2>
            <ValidationPanel validacion={res.validacion} />
          </section>

          <section className="card">
            <h2>Horas por colaborador</h2>
            <div className="grid-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Colaborador</th>
                    <th>Rol</th>
                    <th>Área</th>
                    <th>Jornada</th>
                    <th>Horas semana</th>
                    <th>Descansos</th>
                    <th>Cumple</th>
                  </tr>
                </thead>
                <tbody>
                  {data.resumenColaboradores.map((c, i) => (
                    <tr key={i}>
                      <td>{c.usuario.nombre}</td>
                      <td>{c.usuario.rol}</td>
                      <td>{c.usuario.area}</td>
                      <td>{c.jornada.codigo}</td>
                      <td>
                        {c.horasSemana}
                        {(c.jornada.horas_sem_min != null || c.jornada.horas_sem_max != null) && (
                          <span className="muted">
                            {' '}
                            ({c.jornada.horas_sem_min ?? '—'}–{c.jornada.horas_sem_max ?? '—'})
                          </span>
                        )}
                      </td>
                      <td>{c.descansos}</td>
                      <td>
                        <span className={`pill ${c.cumpleJornada ? 'yes' : 'no'}`}>
                          {c.cumpleJornada ? 'Sí' : 'No'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h2>Cobertura por hora</h2>
            {data.diasSemana.map((nombre, dia) => (
              <CoberturaDia
                key={dia}
                dia={`${nombre} · ${data.fechas[dia]}`}
                horas={data.horas}
                req={data.coberturaReq[dia]}
                real={data.aforoReal[dia]}
              />
            ))}
          </section>

          <section className="card">
            <h2>Detalle por día</h2>
            <div className="day-tabs">
              {data.diasSemana.map((nombre, dia) => (
                <button
                  key={dia}
                  className={`day-tab ${dia === diaActivo ? 'is-active' : ''}`}
                  onClick={() => setDiaActivo(dia)}
                >
                  {DIAS_CORTOS[dia]}
                </button>
              ))}
            </div>
            <h3 className="day-title">
              {data.diasSemana[diaActivo]} · {data.fechas[diaActivo]}
            </h3>
            <DetalleDia detalle={data.detallePorDia[diaActivo]} horas={data.horas} />
            <EditorDia
              fecha={data.fechas[diaActivo]}
              turnos={data.turnos || []}
              colaboradores={data.colaboradores || []}
              sede={res.sedeId}
              semana={res.semana}
              publicada={estado === 'PUBLICADA'}
              onChange={cargar}
            />
          </section>
        </>
      )}
    </div>
  );
}
