// Campo <select> con etiqueta, controlado.
export default function Select({ label, value, onChange, options, required, placeholder, help }) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <em className="req"> *</em>}
      </span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)} required={required}>
        <option value="">{placeholder ?? '— Seleccionar —'}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {help && <small className="help">{help}</small>}
    </label>
  );
}
