// =====================================================================
//  AdminsPage — El admin general crea/edita los administradores y su sede.
//  General (sin sede) = ve todo; con sede = solo esa sede.
// =====================================================================
import { useEffect, useState } from 'react';
import { adminsApi } from './adminsApi.js';
import Button from '../../shared/components/Button.jsx';
import Alert from '../../shared/components/Alert.jsx';

const VACIO = { username: '', nombre: '', password: '', sede_id: '' };

export default function AdminsPage() {
  const [data, setData] = useState({ admins: [], sedes: [], yoId: null });
  const [editId, setEditId] = useState(null);     // id en edición, 'nuevo', o null
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const cargar = () => adminsApi.list().then(setData).catch((e) => setError(e.message));
  useEffect(() => { cargar(); }, []);

  const abrirNuevo = () => { setEditId('nuevo'); setForm(VACIO); setError(''); setOk(''); };
  const abrirEdicion = (a) => { setEditId(a.id); setForm({ username: a.username, nombre: a.nombre || '', password: '', sede_id: a.sede_id || '' }); setError(''); setOk(''); };
  const cerrar = () => { setEditId(null); setForm(VACIO); };

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId === 'nuevo') await adminsApi.create(form);
      else await adminsApi.update(editId, form);
      setOk('Administrador guardado.');
      cerrar();
      cargar();
    } catch (err) { setError(err.message); }
  };

  const eliminar = async (a) => {
    if (!window.confirm(`¿Eliminar al administrador "${a.username}"?`)) return;
    setError('');
    try { await adminsApi.remove(a.id); cargar(); }
    catch (err) { setError(err.message); }
  };

  return (
    <div>
      <div className="page-hero">
        <h1>Administradores</h1>
        <p>El administrador general ve y gestiona todas las sedes. Un administrador de sede solo ve y gestiona la suya.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {ok && <Alert type="ok">{ok}</Alert>}

      <section className="card">
        <div className="toolbar">
          <h2>Cuentas de administrador</h2>
          <div className="toolbar__spacer" />
          {editId === null && <Button onClick={abrirNuevo}>Nuevo administrador</Button>}
        </div>

        {editId !== null && (
          <form onSubmit={guardar} className="card" style={{ background: 'var(--color-bg)' }}>
            <h3>{editId === 'nuevo' ? 'Nuevo administrador' : 'Editar administrador'}</h3>
            <div className="patron-dias">
              <label className="field">
                <span>Usuario *</span>
                <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required autoComplete="off" />
              </label>
              <label className="field">
                <span>Nombre</span>
                <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
              </label>
              <label className="field">
                <span>{editId === 'nuevo' ? 'Contraseña *' : 'Contraseña (dejar vacío para no cambiar)'}</span>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={editId === 'nuevo'} autoComplete="new-password" />
              </label>
              <label className="field">
                <span>Alcance</span>
                <select value={form.sede_id} onChange={(e) => setForm({ ...form, sede_id: e.target.value })}>
                  <option value="">General (todas las sedes)</option>
                  {data.sedes.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                </select>
              </label>
            </div>
            <div className="form-actions">
              <Button type="button" variant="ghost" onClick={cerrar}>Cancelar</Button>
              <Button type="submit">Guardar</Button>
            </div>
          </form>
        )}

        <div className="scroll-x">
          <table className="data-table">
            <thead><tr><th>Usuario</th><th>Nombre</th><th>Alcance</th><th /></tr></thead>
            <tbody>
              {data.admins.map((a) => (
                <tr key={a.id}>
                  <td>{a.username}{a.id === data.yoId ? ' (tú)' : ''}</td>
                  <td>{a.nombre || '—'}</td>
                  <td>{a.sede_id ? a.sede : <strong>General</strong>}</td>
                  <td className="row-actions">
                    <button className="link" onClick={() => abrirEdicion(a)}>Editar</button>
                    {a.id !== data.yoId && <button className="link danger" onClick={() => eliminar(a)}>Eliminar</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
