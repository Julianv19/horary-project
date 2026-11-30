// =====================================================================
//  IncapacidadesPage — registrar ausencias (incapacidad / licencia /
//  vacaciones / permiso) y aplicarlas a una semana ya generada.
// =====================================================================
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { incapacidadesApi } from './incapacidadesApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';
import ConfirmDialog from '../../shared/components/ConfirmDialog.jsx';

const VACIO = { usuario_id: '', tipo: '', fecha_inicio: '', fecha_fin: '', motivo: '' };

const TIPO_LABEL = {
  INCAPACIDAD: 'Incapacidad',
  LICENCIA: 'Licencia',
  VACACIONES: 'Vacaciones',
  PERMISO: 'Permiso',
};
const TIPO_PILL = { INCAPACIDAD: 'rech', VACACIONES: 'yes', LICENCIA: 'pend', PERMISO: 'no' };

export default function IncapacidadesPage() {
  const navigate = useNavigate();
  const [ausencias, setAusencias] = useState(null);
  const [opciones, setOpciones] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [aplicarForm, setAplicarForm] = useState({ sede_id: '', semana: '' });
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const cargarLista = () => incapacidadesApi.list().then(setAusencias);

  useEffect(() => {
    Promise.all([incapacidadesApi.list(), incapacidadesApi.opciones()])
      .then(([lista, ops]) => {
        setAusencias(lista);
        setOpciones(ops);
        setAplicarForm({ sede_id: String(ops.sedeId ?? ''), semana: ops.semana ?? '' });
      })
      .catch((e) => setError(e.message));
  }, []);

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const setAp = (campo, valor) => setAplicarForm((f) => ({ ...f, [campo]: valor }));

  const crear = async (e) => {
    e.preventDefault();
    setError('');
    setAviso('');
    setGuardando(true);
    try {
      await incapacidadesApi.create(form);
      setForm(VACIO);
      await cargarLista();
      setAviso('Ausencia registrada.');
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = (id) => setPendingDelete(id);
  const confirmDelete = async () => {
    const id = pendingDelete;
    setPendingDelete(null);
    await incapacidadesApi.remove(id);
    await cargarLista();
  };

  const aplicar = async (e) => {
    e.preventDefault();
    setError('');
    setAviso('');
    try {
      const r = await incapacidadesApi.aplicar({
        sede_id: Number(aplicarForm.sede_id),
        semana: aplicarForm.semana,
      });
      navigate(`/aforo/ver?sede=${aplicarForm.sede_id}&semana=${aplicarForm.semana}`);
      return r;
    } catch (err) {
      setError(err.message);
    }
  };

  if (!ausencias || !opciones) {
    return error ? <Alert type="error">{error}</Alert> : <Spinner />;
  }

  return (
    <div>
      <div className="page-hero">
        <h1>Incapacidades y ausencias</h1>
        <p>Las ausencias bloquean esos días del colaborador y pueden retirarse de un horario ya generado.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {aviso && <Alert type="ok">{aviso}</Alert>}

      <section className="card">
        <h2>Nueva ausencia</h2>
        <form className="form" onSubmit={crear}>
          <div className="form__row">
            <label className="field">
              <span>Colaborador</span>
              <select value={form.usuario_id} onChange={(e) => set('usuario_id', e.target.value)} required>
                <option value="">— elige —</option>
                {opciones.usuarios.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Tipo</span>
              <select value={form.tipo} onChange={(e) => set('tipo', e.target.value)} required>
                <option value="">— elige —</option>
                {opciones.tipos.map((t) => (
                  <option key={t} value={t}>
                    {TIPO_LABEL[t] || t}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form__row">
            <label className="field">
              <span>Desde</span>
              <input type="date" value={form.fecha_inicio} onChange={(e) => set('fecha_inicio', e.target.value)} required />
            </label>
            <label className="field">
              <span>Hasta</span>
              <input type="date" value={form.fecha_fin} onChange={(e) => set('fecha_fin', e.target.value)} required />
            </label>
          </div>

          <label className="field">
            <span>Motivo (opcional)</span>
            <textarea value={form.motivo} onChange={(e) => set('motivo', e.target.value)} rows={2} />
          </label>

          <div className="form__actions">
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Guardando…' : 'Registrar ausencia'}
            </Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Aplicar a un horario generado</h2>
        <p className="muted">Retira del horario de esa semana los turnos que caen en una ausencia.</p>
        <form className="form" onSubmit={aplicar}>
          <div className="form__row">
            <label className="field">
              <span>Sede</span>
              <select value={aplicarForm.sede_id} onChange={(e) => setAp('sede_id', e.target.value)} required>
                {opciones.sedes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Semana (lunes)</span>
              <input type="date" value={aplicarForm.semana} onChange={(e) => setAp('semana', e.target.value)} required />
            </label>
          </div>
          <div className="form__actions">
            <Button type="submit" variant="ghost" disabled={!aplicarForm.sede_id}>
              Aplicar al horario
            </Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Registradas</h2>
        {ausencias.length === 0 ? (
          <p className="muted">No hay ausencias registradas.</p>
        ) : (
          <div className="grid-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Colaborador</th>
                  <th>Sede</th>
                  <th>Tipo</th>
                  <th>Desde</th>
                  <th>Hasta</th>
                  <th>Motivo</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {ausencias.map((a) => (
                  <tr key={a.id}>
                    <td>{a.usuario}</td>
                    <td>{a.sede}</td>
                    <td>
                      <span className={`pill ${TIPO_PILL[a.tipo] || 'no'}`}>{TIPO_LABEL[a.tipo] || a.tipo}</span>
                    </td>
                    <td>{a.fecha_inicio}</td>
                    <td>{a.fecha_fin}</td>
                    <td>{a.motivo || '—'}</td>
                    <td className="data-table__actions">
                      <Button variant="danger" onClick={() => eliminar(a.id)}>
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
        message="¿Eliminar esta ausencia? Esta acción no se puede deshacer."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
