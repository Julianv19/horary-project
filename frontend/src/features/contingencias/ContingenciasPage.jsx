// =====================================================================
//  ContingenciasPage — registrar contingencias operativas (ausencias de
//  último momento) y listarlas. Al crear se abre la vista de reemplazos.
// =====================================================================
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { contingenciasApi } from './contingenciasApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';

const VACIO = { usuario_id: '', fecha: '', fecha_fin: '', motivo: '', obs: '' };
const PILL = { RESUELTA: 'yes', SIN_REEMPLAZO: 'rech', ABIERTA: 'pend', PENDIENTE: 'pend' };

export default function ContingenciasPage() {
  const navigate = useNavigate();
  const [contingencias, setContingencias] = useState(null);
  const [opciones, setOpciones] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    Promise.all([contingenciasApi.list(), contingenciasApi.opciones()])
      .then(([lista, ops]) => {
        setContingencias(lista);
        setOpciones(ops);
      })
      .catch((e) => setError(e.message));
  }, []);

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  const crear = async (e) => {
    e.preventDefault();
    setError('');
    setGuardando(true);
    try {
      const r = await contingenciasApi.create(form);
      navigate(`/contingencias/${r.id}`);
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  };

  if (!contingencias || !opciones) {
    return error ? <Alert type="error">{error}</Alert> : <Spinner />;
  }

  return (
    <div>
      <div className="page-hero">
        <h1>Contingencias operativas</h1>
        <p>Registra una ausencia de último momento y busca un reemplazo del mismo rol sin romper el horario.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <section className="card">
        <div className="card__head">
          <h2>Nueva contingencia</h2>
          <Link className="btn btn--ghost" to="/contingencias/historial">
            Ver historial
          </Link>
        </div>
        <form className="form" onSubmit={crear}>
          <div className="form__row">
            <label className="field">
              <span>Colaborador afectado</span>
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
              <span>Fecha</span>
              <input type="date" value={form.fecha} onChange={(e) => set('fecha', e.target.value)} required />
            </label>
          </div>

          <label className="field">
            <span>Motivo</span>
            <input value={form.motivo} onChange={(e) => set('motivo', e.target.value)} placeholder="Incapacidad súbita, emergencia…" />
          </label>

          <label className="field">
            <span>Observaciones (opcional)</span>
            <textarea value={form.obs} onChange={(e) => set('obs', e.target.value)} rows={2} />
          </label>

          <div className="form__actions">
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Creando…' : 'Crear y buscar reemplazo'}
            </Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Registradas</h2>
        {contingencias.length === 0 ? (
          <p className="muted">No hay contingencias registradas.</p>
        ) : (
          <div className="grid-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Colaborador</th>
                  <th>Sede</th>
                  <th>Fecha</th>
                  <th>Motivo</th>
                  <th>Estado</th>
                  <th>Reemplazo</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {contingencias.map((c) => (
                  <tr key={c.id}>
                    <td>{c.usuario}</td>
                    <td>{c.sede}</td>
                    <td>{c.fecha}</td>
                    <td>{c.motivo || '—'}</td>
                    <td>
                      <span className={`pill ${PILL[c.estado] || 'no'}`}>{c.estado}</span>
                    </td>
                    <td>{c.reemplazo || '—'}</td>
                    <td className="data-table__actions">
                      <Button variant="ghost" onClick={() => navigate(`/contingencias/${c.id}`)}>
                        Reemplazos
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
