// =====================================================================
//  ValidationPanel — muestra los conflictos de validación del horario,
//  separados por severidad (obligatorias vs. sugerencias).
// =====================================================================
function Grupo({ titulo, tono, items }) {
  return (
    <div className={`valpanel valpanel--${tono}`}>
      <h3 className="valpanel__title">{titulo}</h3>
      <ul className="valpanel__list">
        {items.map((c, i) => (
          <li key={i}>
            <strong>{c.colaborador}</strong>
            {c.turno ? <span className="valpanel__turno"> · {c.turno}</span> : null}
            <div className="valpanel__motivo">{c.motivo}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ValidationPanel({ validacion }) {
  if (!validacion) return null;

  const conflictos = validacion.conflictos || [];
  const obligatorias = conflictos.filter((c) => c.severidad === 'obligatoria');
  const sugerencias = conflictos.filter((c) => c.severidad === 'sugerencia');

  if (obligatorias.length === 0 && sugerencias.length === 0) {
    return <div className="alert alert--ok">✅ Sin conflictos. El horario cumple todas las reglas.</div>;
  }

  return (
    <div className="valpanel-wrap">
      {obligatorias.length > 0 && (
        <Grupo
          tono="error"
          titulo={`⛔ ${obligatorias.length} conflicto(s) obligatorio(s) — impiden publicar`}
          items={obligatorias}
        />
      )}
      {sugerencias.length > 0 && (
        <Grupo
          tono="warn"
          titulo={`⚠️ ${sugerencias.length} aviso(s) — no impiden publicar`}
          items={sugerencias}
        />
      )}
    </div>
  );
}
