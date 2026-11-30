// =====================================================================
//  PatronesPage — lista de patrones de turnos y alta rápida.
// =====================================================================
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { patronesApi } from './patronesApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';
import ConfirmDialog from '../../shared/components/ConfirmDialog.jsx';

const VACIO = { nombre: '', rutina: '', descripcion: '' };

export default function PatronesPage() {
  const navigate = useNavigate();
  const [patrones, setPatrones] = useState(null);
  const [rutinas, setRutinas] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const cargarLista = () => patronesApi.list().then(setPatrones);

  useEffect(() => {
    Promise.all([patronesApi.list(), patronesApi.opciones()])
      .then(([lista, ops]) => {
        setPatrones(lista);
        setRutinas(ops.rutinas);
      })
      .catch((e) => setError(e.message));
  }, []);

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  const crear = async (e) => {
    e.preventDefault();
    setError('');
    setGuardando(true);
    try {
      const r = await patronesApi.create(form);
      navigate(`/patrones/${r.id}/editar`);
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  };

  const eliminar = (id) => setPendingDelete(id);
  const confirmDelete = async () => {
    const id = pendingDelete;
    setPendingDelete(null);
    await patronesApi.remove(id);
    await cargarLista();
  };

  if (!patrones) {
    return error ? <Alert type="error">{error}</Alert> : <Spinner />;
  }

  return (
    <div>
      <div className="page-hero">
        <h1>Patrones de turnos</h1>
        <p>Plantillas de turnos por día (admiten turnos partidos) que se asignan a colaboradores.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <section className="card">
        <h2>Nuevo patrón</h2>
        <form className="form" onSubmit={crear}>
          <div className="form__row">
            <label className="field">
              <span>Nombre</span>
              <input value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required />
            </label>
            <label className="field">
              <span>Rutina</span>
              <select value={form.rutina} onChange={(e) => set('rutina', e.target.value)}>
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
            <span>Descripción (opcional)</span>
            <textarea value={form.descripcion} onChange={(e) => set('descripcion', e.target.value)} rows={2} />
          </label>
          <div className="form__actions">
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Creando…' : 'Crear y añadir turnos'}
            </Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Registrados</h2>
        {patrones.length === 0 ? (
          <p className="muted">No hay patrones definidos.</p>
        ) : (
          <div className="grid-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Rutina</th>
                  <th>Días</th>
                  <th>Turnos</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {patrones.map((p) => (
                  <tr key={p.id}>
                    <td>{p.nombre}</td>
                    <td>{p.rutina || '—'}</td>
                    <td>{p.dias}</td>
                    <td>{p.turnos}</td>
                    <td className="data-table__actions">
                      <Button variant="ghost" onClick={() => navigate(`/patrones/${p.id}/editar`)}>
                        Editar
                      </Button>
                      <Button variant="danger" onClick={() => eliminar(p.id)}>
                        Eliminar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete != null}
        message="¿Eliminar este patrón? Se desvincularán los colaboradores que lo usen."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
