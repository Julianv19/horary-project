// =====================================================================
//  PatronEditPage — editar un patrón y gestionar sus turnos por día.
// =====================================================================
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { patronesApi } from './patronesApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';

export default function PatronEditPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [meta, setMeta] = useState({ nombre: '', rutina: '', descripcion: '' });
  const [turno, setTurno] = useState({ dia_semana: '0', hora_inicio: '', hora_fin: '' });
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  const cargar = () =>
    patronesApi.get(id).then((d) => {
      setData(d);
      setMeta({ nombre: d.patron.nombre || '', rutina: d.patron.rutina || '', descripcion: d.patron.descripcion || '' });
    });

  useEffect(() => {
    cargar().catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const guardarMeta = async (e) => {
    e.preventDefault();
    setError('');
    setAviso('');
    try {
      await patronesApi.update(id, meta);
      setAviso('Patrón actualizado.');
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const agregarTurno = async (e) => {
    e.preventDefault();
    setError('');
    setAviso('');
    try {
      await patronesApi.addTurno(id, turno);
      setTurno((t) => ({ ...t, hora_inicio: '', hora_fin: '' }));
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const quitarTurno = async (tid) => {
    await patronesApi.removeTurno(id, tid);
    await cargar();
  };

  if (!data && !error) return <Spinner />;
  if (!data) return <Alert type="error">{error}</Alert>;

  const { rutinas, dias, turnosPorDia } = data;

  return (
    <div>
      <div className="page-hero">
        <h1>Editar patrón</h1>
        <p>
          <Link to="/patrones">← Patrones</Link> · {data.patron.nombre}
        </p>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {aviso && <Alert type="ok">{aviso}</Alert>}

      <section className="card">
        <h2>Datos</h2>
        <form className="form" onSubmit={guardarMeta}>
          <div className="form__row">
            <label className="field">
              <span>Nombre</span>
              <input value={meta.nombre} onChange={(e) => setMeta((m) => ({ ...m, nombre: e.target.value }))} required />
            </label>
            <label className="field">
              <span>Rutina</span>
              <select value={meta.rutina} onChange={(e) => setMeta((m) => ({ ...m, rutina: e.target.value }))}>
                <option value="">(sin rutina)</option>
                {rutinas.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span>Descripción</span>
            <textarea value={meta.descripcion} onChange={(e) => setMeta((m) => ({ ...m, descripcion: e.target.value }))} rows={2} />
          </label>
          <div className="form__actions">
            <Button type="submit">Guardar datos</Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Añadir turno</h2>
        <form className="form" onSubmit={agregarTurno}>
          <div className="form__row">
            <label className="field">
              <span>Día</span>
              <select value={turno.dia_semana} onChange={(e) => setTurno((t) => ({ ...t, dia_semana: e.target.value }))}>
                {dias.map((nombre, d) => (
                  <option key={d} value={d}>
                    {nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Desde</span>
              <input type="time" value={turno.hora_inicio} onChange={(e) => setTurno((t) => ({ ...t, hora_inicio: e.target.value }))} required />
            </label>
            <label className="field">
              <span>Hasta</span>
              <input type="time" value={turno.hora_fin} onChange={(e) => setTurno((t) => ({ ...t, hora_fin: e.target.value }))} required />
            </label>
          </div>
          <div className="form__actions">
            <Button type="submit" variant="ghost">
              Añadir turno
            </Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Turnos por día</h2>
        <div className="patron-dias">
          {dias.map((nombre, d) => {
            const turnos = turnosPorDia[d] || [];
            return (
              <div key={d} className="patron-dia">
                <h4>{nombre}</h4>
                {turnos.length === 0 ? (
                  <p className="muted">Descansa</p>
                ) : (
                  <ul className="patron-turnos">
                    {turnos.map((t) => (
                      <li key={t.id}>
                        <span>
                          {t.hora_inicio}–{t.hora_fin}
                        </span>
                        <button className="link danger" onClick={() => quitarTurno(t.id)}>
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
