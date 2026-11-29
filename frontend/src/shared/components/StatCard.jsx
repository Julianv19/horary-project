// Tarjeta de indicador. Reemplaza al antiguo include EJS con <% %>.
export default function StatCard({ valor, label, variant = '' }) {
  return (
    <article className={`stat-card ${variant}`.trim()}>
      <span className="stat-card__value">{valor}</span>
      <span className="stat-card__label">{label}</span>
    </article>
  );
}
