// =====================================================================
//  DescansosPage — registrar solicitudes de descanso y aprobarlas o
//  rechazarlas. Las aprobadas bloquean ese día en el motor de aforo.
// =====================================================================
import { useEffect, useState } from 'react';
import { descansosApi } from './descansosApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';
import ConfirmDialog from '../../shared/components/ConfirmDialog.jsx';

const VACIO = { usuario_id: '', fecha: '', motivo: '' };

const PILL = { PENDIENTE: 'pend', APROBADA: 'yes', RECHAZADA: 'rech' };
const ESTADO_LABEL = { PENDIENTE: 'Pendiente', APROBADA: 'Aprobada', RECHAZADA: 'Rechazada' };

export default function DescansosPage() {
  const [solicitudes, setSolicitudes] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const cargarLista = () => descansosApi.list().then(setSolicitudes);

  useEffect(() => {
    Promise.all([descansosApi.list(), descansosApi.opciones()])
      .then(([lista, ops]) => {
        setSolicitudes(lista);
        setUsuarios(ops.usuarios);
      })
      .catch((e) => setError(e.message));
  }, []);

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  const crear = async (e) => {
    e.preventDefault();
    setError('');
    setAviso('');
    setGuardando(true);
    try {
      await descansosApi.create(form);
      setForm(VACIO);
      await cargarLista();
      setAviso('Solicitud registrada (pendiente de aprobación).');
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const cambiar = async (id, estado) => {
    setError('');
    try {
      await descansosApi.estado(id, estado);
      await cargarLista();
    } catch (err) {
      setError(err.message);
    }
  };

  const eliminar = (id) => setPendingDelete(id);
  const confirmDelete = async () => {
    const id = pendingDelete;
    setPendingDelete(null);
    await descansosApi.remove(id);
    await cargarLista();
  };

  if (!solicitudes) {
    return error ? <Alert type="error">{error}</Alert> : <Spinner />;
  }

  return (
    <div>
      <div className="page-hero">
        <h1>Solicitudes de descanso</h1>
        <p>Las solicitudes aprobadas bloquean ese día del colaborador al generar el horario.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {aviso && <Alert type="ok">{aviso}</Alert>}

      <section className="card">
        <h2>Nueva solicitud</h2>
        <form className="form" onSubmit={crear}>
          <div className="form__row">
            <label className="field">
              <span>Colaborador</span>
              <select value={form.usuario_id} onChange={(e) => set('usuario_id', e.target.value)} required>
                <option value="">— elige —</option>
                {usuarios.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Fecha</span>
              <input type="date" value={form.fecha} onChange={(e) => set('fecha', e.target.value)} required />
            </label>
          </div>

          <label className="field">
            <span>Motivo (opcional)</span>
            <textarea value={form.motivo} onChange={(e) => set('motivo', e.target.value)} rows={2} />
          </label>

          <div className="form__actions">
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Guardando…' : 'Registrar solicitud'}
            </Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Solicitudes</h2>
        {solicitudes.length === 0 ? (
          <p className="muted">No hay solicitudes registradas.</p>
        ) : (
          <div className="grid-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Colaborador</th>
                  <th>Sede</th>
                  <th>Día</th>
                  <th>Fecha</th>
                  <th>Motivo</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {solicitudes.map((s) => (
                  <tr key={s.id}>
                    <td>{s.usuario}</td>
                    <td>{s.sede}</td>
                    <td>{s.diaNombre}</td>
                    <td>{s.fecha}</td>
                    <td>{s.motivo || '—'}</td>
                    <td>
                      <span className={`pill ${PILL[s.estado] || 'no'}`}>{ESTADO_LABEL[s.estado] || s.estado}</span>
                    </td>
                    <td className="data-table__actions">
                      {s.estado !== 'APROBADA' && (
                        <Button variant="ghost" onClick={() => cambiar(s.id, 'APROBADA')}>
                          Aprobar
                        </Button>
                      )}
                      {s.estado !== 'RECHAZADA' && (
                        <Button variant="ghost" onClick={() => cambiar(s.id, 'RECHAZADA')}>
                          Rechazar
                        </Button>
                      )}
                      <Button variant="danger" onClick={() => eliminar(s.id)}>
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
        message="¿Eliminar esta solicitud? Esta acción no se puede deshacer."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
