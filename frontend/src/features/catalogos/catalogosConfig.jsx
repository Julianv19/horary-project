// =====================================================================
//  Configuración declarativa de los catálogos CRUD (sin duplicar código).
//  Cada entrada alimenta a <CrudList> y <CrudForm>.
// =====================================================================
const Bool = ({ v }) => <span className={`pill ${v ? 'yes' : 'no'}`}>{v ? 'Sí' : 'No'}</span>;
const Swatch = ({ c }) => (
  <span>
    <span className="swatch" style={{ background: c }} /> {c}
  </span>
);

const base = (apiPath) => `/${apiPath}`;

export const CATALOGOS = [
  {
    apiPath: 'sedes',
    base: base('sedes'),
    title: 'Sedes',
    singular: 'sede',
    needsOptions: false,
    defaults: { nombre: '', ciudad: '', activo: true },
    columns: [
      { key: 'nombre', label: 'Nombre' },
      { key: 'ciudad', label: 'Ciudad' },
      { key: 'activo', label: 'Activa', render: (r) => <Bool v={r.activo} /> },
    ],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true },
      { name: 'ciudad', label: 'Ciudad' },
      { name: 'activo', label: 'Activa', type: 'checkbox' },
    ],
  },
  {
    apiPath: 'areas',
    base: base('areas'),
    title: 'Áreas',
    singular: 'área',
    needsOptions: false,
    defaults: { nombre: '', orden: 0 },
    columns: [
      { key: 'nombre', label: 'Nombre' },
      { key: 'orden', label: 'Orden' },
    ],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true },
      { name: 'orden', label: 'Orden', type: 'number' },
    ],
  },
  {
    apiPath: 'roles',
    base: base('roles'),
    title: 'Roles',
    singular: 'rol',
    needsOptions: true,
    defaults: { nombre: '', area_id: '', color: '#cccccc', pedidos_hora: '' },
    columns: [
      { key: 'nombre', label: 'Nombre' },
      { key: 'area', label: 'Área' },
      { key: 'color', label: 'Color', render: (r) => <Swatch c={r.color} /> },
      { key: 'pedidos_hora', label: 'Pedidos/h' },
    ],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true },
      { name: 'area_id', label: 'Área', type: 'select', optionsKey: 'areas', required: true },
      { name: 'color', label: 'Color', type: 'color' },
      { name: 'pedidos_hora', label: 'Pedidos/hora (capacidad)', type: 'number', step: '0.5', help: 'Pedidos que este cargo atiende por hora. Se usará para estimar el personal cuando haya ventas cargadas.' },
    ],
  },
  {
    apiPath: 'jornadas',
    base: base('jornadas'),
    title: 'Tipos de jornada',
    singular: 'tipo de jornada',
    needsOptions: false,
    defaults: {
      codigo: '', nombre: '', horas_dia_exactas: '', horas_dia_min: '', horas_dia_max: '',
      horas_sem_min: '', horas_sem_max: '', dias_trabajo: 6, descripcion: '',
    },
    columns: [
      { key: 'codigo', label: 'Código' },
      { key: 'nombre', label: 'Nombre' },
      { key: 'horas_dia_exactas', label: 'H/día' },
      { key: 'horas_sem_min', label: 'H/sem mín' },
      { key: 'horas_sem_max', label: 'H/sem máx' },
      { key: 'dias_trabajo', label: 'Días' },
    ],
    fields: [
      { name: 'codigo', label: 'Código', required: true, help: 'Ej: TC, PAR, SUP' },
      { name: 'nombre', label: 'Nombre', required: true },
      { name: 'horas_dia_exactas', label: 'Horas/día exactas', type: 'number', step: '0.5', help: 'Vacío si es flexible' },
      { name: 'horas_dia_min', label: 'Horas/día mín', type: 'number', step: '0.5' },
      { name: 'horas_dia_max', label: 'Horas/día máx', type: 'number', step: '0.5' },
      { name: 'horas_sem_min', label: 'Horas/semana mín', type: 'number', step: '0.5' },
      { name: 'horas_sem_max', label: 'Horas/semana máx', type: 'number', step: '0.5' },
      { name: 'dias_trabajo', label: 'Días de trabajo', type: 'number' },
      { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    ],
  },
  {
    apiPath: 'demanda',
    base: base('demanda'),
    title: 'Demanda operativa',
    singular: 'demanda',
    needsOptions: true,
    defaults: {
      sede_id: '', dia_semana: '', hora_inicio: '', hora_fin: '', rol_id: '', personas: 1,
      prioridad: 'MEDIA', obs: '',
    },
    columns: [
      { key: 'dia', label: 'Día' },
      { key: 'franja', label: 'Franja' },
      { key: 'rol', label: 'Rol' },
      { key: 'personas', label: 'Personas' },
      { key: 'prioridad', label: 'Prioridad' },
    ],
    fields: [
      { name: 'sede_id', label: 'Sede', type: 'select', optionsKey: 'sedes', required: true },
      { name: 'dia_semana', label: 'Día de la semana', type: 'select', optionsKey: 'dias', required: true },
      { name: 'hora_inicio', label: 'Desde', type: 'time', required: true },
      { name: 'hora_fin', label: 'Hasta', type: 'time', required: true },
      { name: 'rol_id', label: 'Rol a reforzar', type: 'select', optionsKey: 'roles', placeholder: '(cualquier rol)' },
      { name: 'personas', label: 'Personas requeridas', type: 'number', required: true },
      { name: 'prioridad', label: 'Prioridad', type: 'select', optionsKey: 'prioridades' },
      { name: 'obs', label: 'Observaciones', type: 'textarea' },
    ],
  },
  {
    apiPath: 'inducciones',
    base: base('inducciones'),
    title: 'Inducciones',
    singular: 'inducción',
    needsOptions: true,
    defaults: { usuario_id: '', mentor_id: '', fecha_inicio: '', fecha_fin: '', obs: '' },
    columns: [
      { key: 'nuevo', label: 'Colaborador nuevo' },
      { key: 'mentor', label: 'Mentor' },
      { key: 'periodo', label: 'Periodo' },
      { key: 'activa', label: 'Activa', render: (r) => <Bool v={r.activa} /> },
    ],
    fields: [
      { name: 'usuario_id', label: 'Colaborador nuevo', type: 'select', optionsKey: 'usuarios', required: true },
      { name: 'mentor_id', label: 'Mentor (experimentado)', type: 'select', optionsKey: 'usuarios', placeholder: '(sin mentor)', help: 'El generador procurará ponerlos en el mismo turno.' },
      { name: 'fecha_inicio', label: 'Inicio de inducción', type: 'date' },
      { name: 'fecha_fin', label: 'Fin de inducción', type: 'date' },
      { name: 'obs', label: 'Observaciones', type: 'textarea' },
    ],
  },
];

export default CATALOGOS;
