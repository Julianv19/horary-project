import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from './Button.jsx';
import Select from './Select.jsx';
import Alert from './Alert.jsx';
import Spinner from './Spinner.jsx';
import api from '../services/apiClient.js';
import { makeResourceApi } from '../services/resourceApi.js';

// Renderiza un campo según su tipo declarado en la config.
function Field({ field, value, onChange, opciones }) {
  const { type = 'text', label, required, placeholder, help, optionsKey, step } = field;

  if (type === 'select') {
    const options = optionsKey ? opciones[optionsKey] || [] : field.options || [];
    return (
      <Select
        label={label}
        required={required}
        value={value}
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        help={help}
      />
    );
  }
  if (type === 'checkbox') {
    return (
      <label className="check">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
        {label}
      </label>
    );
  }
  if (type === 'textarea') {
    return (
      <label className="field">
        <span>{label}</span>
        <textarea rows={2} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      </label>
    );
  }
  if (type === 'color') {
    return (
      <label className="field">
        <span>{label}</span>
        <input type="color" value={value || '#cccccc'} onChange={(e) => onChange(e.target.value)} />
      </label>
    );
  }
  return (
    <label className="field">
      <span>
        {label}
        {required && <em className="req"> *</em>}
      </span>
      <input
        type={type}
        value={value ?? ''}
        step={step}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        required={required}
      />
      {help && <small className="help">{help}</small>}
    </label>
  );
}

// Formulario CRUD genérico (alta/edición) guiado por configuración.
export default function CrudForm({ config }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);
  const resApi = makeResourceApi(config.apiPath);

  const [form, setForm] = useState(config.defaults);
  const [opciones, setOpciones] = useState(config.needsOptions ? null : {});
  const [loaded, setLoaded] = useState(!editando);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (config.needsOptions) api.get('/opciones').then(setOpciones).catch((e) => setError(e.message));
    if (editando) {
      resApi
        .get(id)
        .then((row) => {
          const coerced = { ...config.defaults, ...row };
          for (const f of config.fields) {
            if (f.type === 'checkbox') coerced[f.name] = !!row[f.name];
            else if (coerced[f.name] == null) coerced[f.name] = '';
          }
          setForm(coerced);
          setLoaded(true);
        })
        .catch((e) => setError(e.message));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editando) await resApi.update(id, form);
      else await resApi.create(form);
      navigate(config.base);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if ((config.needsOptions && !opciones) || !loaded) return <Spinner />;

  return (
    <>
      <section className="page-hero">
        <h1>{editando ? `Editar ${config.singular}` : `Nuevo ${config.singular}`}</h1>
      </section>

      <form className="card form-narrow" onSubmit={submit}>
        <Alert type="error">{error}</Alert>
        {config.fields.map((field) => (
          <Field
            key={field.name}
            field={field}
            value={form[field.name]}
            onChange={(v) => set(field.name, v)}
            opciones={opciones}
          />
        ))}
        <div className="form-actions">
          <Button type="submit" disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate(config.base)}>
            Cancelar
          </button>
        </div>
      </form>
    </>
  );
}
