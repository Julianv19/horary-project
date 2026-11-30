// =====================================================================
//  RestriccionesPage — restricciones de un colaborador (turnos fijos,
//  médicas, académicas, vacaciones, días/franjas no disponibles).
//  Las vacaciones requieren aprobación; el resto quedan activas.
// =====================================================================
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { restriccionesApi } from './restriccionesApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';
import ConfirmDialog from '../../shared/components/ConfirmDialog.jsx';

const VACIO = {
  tipo: '', fecha_inicio: '', fecha_fin: '', dias_semana: [], hora_inicio: '', hora_fin: '', obs: '',
};
const PILL = { APROBADA: 'yes', PENDIENTE: 'pend', RECHAZADA: 'rech' };

export default function RestriccionesPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const cargar = () => restriccionesApi.list(id).then(setData);

  useEffect(() => {
    restriccionesApi.list(id).then(setData).catch((e) => setError(e.message));
  }, [id]);

  const tipoLabel = useMemo(() => {
    const m = {};
    (data?.tipos ?? []).forEach((t) => {
      m[t.val] = t.label;
    });
    return m;
  }, [data]);

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  const toggleDia = (d) =>
    setForm((f) => ({
      ...f,
      dias_semana: f.dias_semana.includes(d) ? f.dias_semana.filter((x) => x !== d) : [...f.dias_semana, d],
    }));

  const esVacaciones = form.tipo === 'VACACIONES';
  const necesitaDias = form.tipo === 'DIAS_NO_DISPONIBLE' || form.tipo === 'FRANJA_NO_DISPONIBLE';
  const necesitaFranja = form.tipo === 'FRANJA_NO_DISPONIBLE';

  const crear = async (e) => {
    e.preventDefault();
    setError('');
    setAviso('');
    setGuardando(true);
    try {
      await restriccionesApi.create(id, form);
      setForm(VACIO);
      await cargar();
      setAviso('Restricción agregada.');
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const toggle = async (rid) => {
    await restriccionesApi.toggle(id, rid);
    await cargar();
  };
  const estado = async (rid, nuevo) => {
    await restriccionesApi.estado(id, rid, nuevo);
    await cargar();
  };
  const eliminar = (rid) => setPendingDelete(rid);
  const confirmDelete = async () => {
    const rid = pendingDelete;
    setPendingDelete(null);
    await restriccionesApi.remove(id, rid);
    await cargar();
  };

  if (!data && !error) return <Spinner />;
  if (!data) return <Alert type="error">{error}</Alert>;

  const { usuario, restricciones, tipos, dias } = data;

  const nombresDias = (csv) =>
    (csv || '')
      .split(',')
      .filter((s) => s !== '')
      .map((i) => dias[Number(i)])
      .join(', ');

  const detalle = (r) => {
    if (r.tipo === 'VACACIONES') return `${r.fecha_inicio || '?'} → ${r.fecha_fin || '?'}`;
    if (r.tipo === 'FRANJA_NO_DISPONIBLE') {
      return `${nombresDias(r.dias_semana) || 'todos'} · ${r.hora_inicio || '?'}–${r.hora_fin || '?'}`;
    }
    if (r.tipo === 'DIAS_NO_DISPONIBLE') return nombresDias(r.dias_semana) || '—';
    return r.obs || '—';
  };

  return (
    <div>
      <div className="page-hero">
        <h1>Restricciones</h1>
        <p>
          <Link to="/colaboradores">← Colaboradores</Link> · {usuario.nombre}
        </p>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {aviso && <Alert type="ok">{aviso}</Alert>}

      <section className="card">
        <h2>Nueva restricción</h2>
        <form className="form" onSubmit={crear}>
          <label className="field">
            <span>Tipo</span>
            <select value={form.tipo} onChange={(e) => set('tipo', e.target.value)} required>
              <option value="">— elige —</option>
              {tipos.map((t) => (
                <option key={t.val} value={t.val}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          {esVacaciones && (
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
          )}

          {necesitaDias && (
            <div className="field">
              <span>Días</span>
              <div className="day-tabs">
                {dias.map((nombre, d) => (
                  <label key={d} className={`day-tab ${form.dias_semana.includes(d) ? 'is-active' : ''}`}>
                    <input
                      type="checkbox"
                      checked={form.dias_semana.includes(d)}
                      onChange={() => toggleDia(d)}
                      style={{ marginRight: 6 }}
                    />
                    {nombre.slice(0, 3)}
                  </label>
                ))}
              </div>
            </div>
          )}

          {necesitaFranja && (
            <div className="form__row">
              <label className="field">
                <span>Desde</span>
                <input type="time" value={form.hora_inicio} onChange={(e) => set('hora_inicio', e.target.value)} required />
              </label>
              <label className="field">
                <span>Hasta</span>
                <input type="time" value={form.hora_fin} onChange={(e) => set('hora_fin', e.target.value)} required />
              </label>
            </div>
          )}

          <label className="field">
            <span>Observaciones (opcional)</span>
            <textarea value={form.obs} onChange={(e) => set('obs', e.target.value)} rows={2} />
          </label>

          <div className="form__actions">
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Guardando…' : 'Agregar restricción'}
            </Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Registradas</h2>
        {restricciones.length === 0 ? (
          <p className="muted">Este colaborador no tiene restricciones.</p>
        ) : (
          <div className="grid-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Detalle</th>
                  <th>Estado</th>
                  <th>Activa</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {restricciones.map((r) => (
                  <tr key={r.id} className={r.activa ? '' : 'row--off'}>
                    <td>{tipoLabel[r.tipo] || r.tipo}</td>
                    <td>{detalle(r)}</td>
                    <td>
                      <span className={`pill ${PILL[r.estado] || 'no'}`}>{r.estado}</span>
                    </td>
                    <td>
                      <span className={`pill ${r.activa ? 'yes' : 'no'}`}>{r.activa ? 'Sí' : 'No'}</span>
                    </td>
                    <td className="data-table__actions">
                      {r.tipo === 'VACACIONES' && r.estado === 'PENDIENTE' && (
                        <>
                          <Button variant="ghost" onClick={() => estado(r.id, 'APROBADA')}>
                            Aprobar
                          </Button>
                          <Button variant="ghost" onClick={() => estado(r.id, 'RECHAZADA')}>
                            Rechazar
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" onClick={() => toggle(r.id)}>
                        {r.activa ? 'Desactivar' : 'Activar'}
                      </Button>
                      <Button variant="danger" onClick={() => eliminar(r.id)}>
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
        message="¿Eliminar esta restricción? Esta acción no se puede deshacer."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
