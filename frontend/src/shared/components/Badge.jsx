const ESTADOS = {
  DISPONIBLE: ['disp', 'Disponible'],
  DESCANSO: ['desc', 'Descansando'],
  INCAPACIDAD: ['inc', 'Incapacidad'],
  VACACIONES: ['vac', 'Vacaciones'],
  INDUCCION: ['ind', 'Inducción'],
  AUSENTE: ['aus', 'Ausente'],
  INACTIVO: ['off', 'Inactivo'],
  BORRADOR: ['desc', 'Borrador'],
  PUBLICADA: ['disp', 'Publicada'],
};

export function EstadoBadge({ estado }) {
  const [cls, label] = ESTADOS[estado] || ['disp', estado];
  return <span className={`estado-badge est-${cls}`}>{label}</span>;
}

export default EstadoBadge;
