import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { colaboradoresApi } from './colaboradoresApi.js';
import Button from '../../shared/components/Button.jsx';
import Select from '../../shared/components/Select.jsx';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';

const EMPTY = {
  nombre: '',
  email: '',
  sede_id: '',
  rol_id: '',
  jornada_tipo_id: '',
  patron_id: '',
  restriccion_tipo: 'NINGUNA',
  restriccion_turno: '',
  restriccion_obs: '',
  es_nuevo: false,
  turno_partido: false,
  activo: true,
};

export default function ColaboradorForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);

  const [opciones, setOpciones] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    colaboradoresApi.opciones().then(setOpciones).catch((e) => setError(e.message));
    if (editando) {
      colaboradoresApi
        .get(id)
        .then((u) =>
          setForm({
            ...EMPTY,
            ...u,
            es_nuevo: !!u.es_nuevo,
            turno_partido: !!u.turno_partido,
            activo: !!u.activo,
            restriccion_tipo: u.restriccion_tipo || 'NINGUNA',
            patron_id: u.patron_id ?? '',
            restriccion_turno: u.restriccion_turno ?? '',
            restriccion_obs: u.restriccion_obs ?? '',
            email: u.email ?? '',
          }),
        )
        .catch((e) => setError(e.message));
    }
  }, [id]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editando) await colaboradoresApi.update(id, form);
      else await colaboradoresApi.create(form);
      navigate('/colaboradores');
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (!opciones) return <Spinner />;

  return (
    <>
      <section className="page-hero">
        <h1>{editando ? 'Editar colaborador' : 'Nuevo colaborador'}</h1>
      </section>

      <form className="card form-narrow" onSubmit={submit}>
        <Alert type="error">{error}</Alert>

        <label className="field">
          <span>Nombre <em className="req">*</em></span>
          <input value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required />
        </label>
        <label className="field">
          <span>Email</span>
          <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </label>

        <Select label="Sede" required value={form.sede_id} onChange={(v) => set('sede_id', v)} options={opciones.sedes} />
        <Select label="Rol" required value={form.rol_id} onChange={(v) => set('rol_id', v)} options={opciones.roles} />
        <Select label="Jornada" required value={form.jornada_tipo_id} onChange={(v) => set('jornada_tipo_id', v)} options={opciones.jornadas} />
        <Select label="Patrón (opcional)" value={form.patron_id} onChange={(v) => set('patron_id', v)} options={opciones.patrones} placeholder="(sin patrón)" help="Si se asigna, el motor seguirá ese patrón de turnos." />
        <Select label="Restricción" value={form.restriccion_tipo} onChange={(v) => set('restriccion_tipo', v)} options={opciones.restriccionTipos} placeholder="Sin restricciones" />
        <Select label="Turno de la restricción" value={form.restriccion_turno} onChange={(v) => set('restriccion_turno', v)} options={opciones.restriccionTurnos} placeholder="(sin turno fijo)" />

        <label className="field">
          <span>Observaciones de la restricción</span>
          <textarea value={form.restriccion_obs} onChange={(e) => set('restriccion_obs', e.target.value)} rows={2} />
        </label>

        <label className="check">
          <input type="checkbox" checked={form.es_nuevo} onChange={(e) => set('es_nuevo', e.target.checked)} />
          En inducción (colaborador nuevo)
        </label>
        <label className="check">
          <input type="checkbox" checked={form.turno_partido} onChange={(e) => set('turno_partido', e.target.checked)} />
          Apto para turno partido (dos bloques: almuerzo + noche)
        </label>
        <label className="check">
          <input type="checkbox" checked={form.activo} onChange={(e) => set('activo', e.target.checked)} />
          Activo
        </label>

        <div className="form-actions">
          <Button type="submit" disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/colaboradores')}>
            Cancelar
          </button>
        </div>
      </form>
    </>
  );
}
