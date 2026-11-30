// =====================================================================
//  SugerenciasPage — registrar y gestionar sugerencias/solicitudes
//  previas que orientan (sin obligar) al motor de aforo.
// =====================================================================
import { useEffect, useMemo, useState } from 'react';
import { sugerenciasApi } from './sugerenciasApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';
import ConfirmDialog from '../../shared/components/ConfirmDialog.jsx';

const VACIO = { usuario_id: '', tipo: '', turno: '', otro_usuario_id: '', texto: '' };

export default function SugerenciasPage() {
  const [sugerencias, setSugerencias] = useState(null);
  const [opciones, setOpciones] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const cargarLista = () => sugerenciasApi.list().then(setSugerencias);

  useEffect(() => {
    Promise.all([sugerenciasApi.list(), sugerenciasApi.opciones()])
      .then(([lista, ops]) => {
        setSugerencias(lista);
        setOpciones(ops);
      })
      .catch((e) => setError(e.message));
  }, []);

  const tipoLabel = useMemo(() => {
    const map = {};
    (opciones?.tipos ?? []).forEach((t) => {
      map[t.val] = t.label;
    });
    return map;
  }, [opciones]);

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  const necesitaTurno = form.tipo === 'PRIORIZAR_TURNO' || form.tipo === 'EVITAR_TURNO';
  const necesitaOtro = form.tipo === 'ACOMPANAR';

  const crear = async (e) => {
    e.preventDefault();
    setError('');
    setAviso('');
    setGuardando(true);
    try {
      await sugerenciasApi.create(form);
      setForm(VACIO);
      await cargarLista();
      setAviso('Sugerencia registrada.');
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const toggle = async (id) => {
    await sugerenciasApi.toggle(id);
    await cargarLista();
  };

  const eliminar = (id) => setPendingDelete(id);
  const confirmDelete = async () => {
    const id = pendingDelete;
    setPendingDelete(null);
    await sugerenciasApi.remove(id);
    await cargarLista();
  };

  const detalle = (s) => {
    if (s.turno) return s.turno === 'MANANA' ? 'Mañana' : 'Tarde-noche';
    if (s.otro_usuario) return `con ${s.otro_usuario}`;
    return s.texto || '—';
  };

  if (!sugerencias || !opciones) {
    return error ? <Alert type="error">{error}</Alert> : <Spinner />;
  }

  return (
    <div>
      <div className="page-hero">
        <h1>Sugerencias y solicitudes</h1>
        <p>Preferencias blandas que orientan la generación del horario sin incumplir reglas obligatorias.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {aviso && <Alert type="ok">{aviso}</Alert>}

      <section className="card">
        <h2>Nueva sugerencia</h2>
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
                  <option key={t.val} value={t.val}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {necesitaTurno && (
            <label className="field">
              <span>Turno</span>
              <select value={form.turno} onChange={(e) => set('turno', e.target.value)}>
                {opciones.turnos.map((t) => (
                  <option key={t.val} value={t.val}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          {necesitaOtro && (
            <label className="field">
              <span>Acompañar a</span>
              <select value={form.otro_usuario_id} onChange={(e) => set('otro_usuario_id', e.target.value)}>
                <option value="">— elige —</option>
                {opciones.usuarios.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="field">
            <span>Nota (opcional)</span>
            <textarea value={form.texto} onChange={(e) => set('texto', e.target.value)} rows={2} />
          </label>

          <div className="form__actions">
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Guardando…' : 'Registrar'}
            </Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Registradas</h2>
        {sugerencias.length === 0 ? (
          <p className="muted">Aún no hay sugerencias registradas.</p>
        ) : (
          <div className="grid-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Colaborador</th>
                  <th>Sede</th>
                  <th>Tipo</th>
                  <th>Detalle</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {sugerencias.map((s) => (
                  <tr key={s.id} className={s.activa ? '' : 'row--off'}>
                    <td>{s.usuario}</td>
                    <td>{s.sede}</td>
                    <td>{tipoLabel[s.tipo] || s.tipo}</td>
                    <td>{detalle(s)}</td>
                    <td>
                      <span className={`pill ${s.activa ? 'yes' : 'no'}`}>{s.activa ? 'Activa' : 'Inactiva'}</span>
                    </td>
                    <td className="data-table__actions">
                      <Button variant="ghost" onClick={() => toggle(s.id)}>
                        {s.activa ? 'Desactivar' : 'Activar'}
                      </Button>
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
        message="¿Eliminar esta sugerencia? Esta acción no se puede deshacer."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
