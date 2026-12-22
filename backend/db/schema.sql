-- =====================================================================
--  Esquema de base de datos  —  Horary Project
--  Motor: PostgreSQL (Neon)
--  Convención: nombres de tabla en singular, snake_case.
--  Los "booleanos" se guardan como INTEGER (0/1) para no cambiar la lógica JS.
-- =====================================================================

-- ---------------------------------------------------------------------
--  SEDE  (multi-sede desde el diseño)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sede (
  id        SERIAL PRIMARY KEY,
  nombre    TEXT    NOT NULL,
  ciudad    TEXT,
  activo    INTEGER NOT NULL DEFAULT 1
);

-- ---------------------------------------------------------------------
--  ÁREA  (grupo por el que se totaliza el aforo)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS area (
  id        SERIAL PRIMARY KEY,
  nombre    TEXT    NOT NULL UNIQUE,
  orden     INTEGER NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------------
--  ROL / CARGO  (pertenece a un área, con color de convención)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rol (
  id           SERIAL PRIMARY KEY,
  nombre       TEXT    NOT NULL,
  area_id      INTEGER NOT NULL REFERENCES area(id) ON DELETE RESTRICT,
  color        TEXT    DEFAULT '#cccccc',
  pedidos_hora REAL,   -- capacidad operativa: pedidos que el cargo atiende por hora (FASE 6.1)
  UNIQUE(nombre, area_id)
);
-- Para bases existentes (idempotente):
ALTER TABLE rol ADD COLUMN IF NOT EXISTS pedidos_hora REAL;

-- ---------------------------------------------------------------------
--  TIPO DE JORNADA  (contrato: reglas de horas configurables)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS jornada_tipo (
  id                SERIAL PRIMARY KEY,
  codigo            TEXT    NOT NULL UNIQUE,
  nombre            TEXT    NOT NULL,
  horas_dia_exactas REAL,
  horas_dia_min     REAL,
  horas_dia_max     REAL,
  horas_sem_min     REAL,
  horas_sem_max     REAL,
  dias_trabajo      INTEGER DEFAULT 6,
  descripcion       TEXT
);

-- ---------------------------------------------------------------------
--  PATRÓN  (plantilla de turnos) — antes de usuario, que lo referencia
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS patron (
  id          SERIAL PRIMARY KEY,
  nombre      TEXT    NOT NULL,
  rutina      TEXT,
  descripcion TEXT
);

CREATE TABLE IF NOT EXISTS patron_turno (
  id           SERIAL PRIMARY KEY,
  patron_id    INTEGER NOT NULL REFERENCES patron(id) ON DELETE CASCADE,
  dia_semana   INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  hora_inicio  TEXT    NOT NULL,
  hora_fin     TEXT    NOT NULL,
  orden        INTEGER NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------------
--  USUARIO / COLABORADOR
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuario (
  id               SERIAL PRIMARY KEY,
  nombre           TEXT    NOT NULL,
  email            TEXT,
  sede_id          INTEGER NOT NULL REFERENCES sede(id)         ON DELETE RESTRICT,
  rol_id           INTEGER NOT NULL REFERENCES rol(id)          ON DELETE RESTRICT,
  jornada_tipo_id  INTEGER NOT NULL REFERENCES jornada_tipo(id) ON DELETE RESTRICT,
  patron_id        INTEGER REFERENCES patron(id)                ON DELETE SET NULL,
  restriccion_tipo  TEXT NOT NULL DEFAULT 'NINGUNA',
  restriccion_turno TEXT,
  restriccion_obs   TEXT,
  es_nuevo          INTEGER NOT NULL DEFAULT 0,
  turno_partido     INTEGER NOT NULL DEFAULT 0,   -- 1 = apto para turno partido (2 bloques: almuerzo + noche)
  apto_barra        INTEGER NOT NULL DEFAULT 0,   -- 1 = puede cubrir barra cuando el titular no la cubre (solo Wings)
  activo           INTEGER NOT NULL DEFAULT 1
);
-- Para bases existentes (idempotente):
ALTER TABLE usuario ADD COLUMN IF NOT EXISTS turno_partido INTEGER NOT NULL DEFAULT 0;
ALTER TABLE usuario ADD COLUMN IF NOT EXISTS apto_barra INTEGER NOT NULL DEFAULT 0;

-- ---------------------------------------------------------------------
--  HORARIO DE LA SEDE  (apertura/cierre por día de la semana)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sede_horario (
  id         SERIAL PRIMARY KEY,
  sede_id    INTEGER NOT NULL REFERENCES sede(id) ON DELETE CASCADE,
  dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  apertura   TEXT    NOT NULL,
  cierre     TEXT    NOT NULL,
  UNIQUE(sede_id, dia_semana)
);

-- ---------------------------------------------------------------------
--  COBERTURA REQUERIDA  (base del aforo por cobertura)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cobertura_requerida (
  id          SERIAL PRIMARY KEY,
  sede_id     INTEGER NOT NULL REFERENCES sede(id) ON DELETE CASCADE,
  rol_id      INTEGER NOT NULL REFERENCES rol(id)  ON DELETE CASCADE,
  dia_semana  INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  hora        INTEGER NOT NULL CHECK (hora BETWEEN 0 AND 23),
  personas    INTEGER NOT NULL DEFAULT 1,
  UNIQUE(sede_id, rol_id, dia_semana, hora)
);

-- ---------------------------------------------------------------------
--  PROGRAMACIÓN  (una semana de horarios para una sede)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS programacion (
  id            SERIAL PRIMARY KEY,
  sede_id       INTEGER NOT NULL REFERENCES sede(id) ON DELETE CASCADE,
  semana_inicio TEXT    NOT NULL,
  estado        TEXT    NOT NULL DEFAULT 'BORRADOR',
  creado_en     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(sede_id, semana_inicio)
);

-- ---------------------------------------------------------------------
--  TURNO  (un bloque de trabajo de un usuario en una fecha)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS turno (
  id               SERIAL PRIMARY KEY,
  programacion_id  INTEGER NOT NULL REFERENCES programacion(id) ON DELETE CASCADE,
  usuario_id       INTEGER NOT NULL REFERENCES usuario(id)      ON DELETE CASCADE,
  fecha            TEXT    NOT NULL,
  hora_inicio      TEXT    NOT NULL,
  hora_fin         TEXT    NOT NULL,
  orden            INTEGER NOT NULL DEFAULT 0,
  editado_manual   INTEGER NOT NULL DEFAULT 0,  -- 1 = ajustado a mano por un admin (se pierde al regenerar)
  cubre_barra      INTEGER NOT NULL DEFAULT 0   -- 1 = este bloque cubre la barra (refuerzo de un apto, no el titular)
);
-- Para bases existentes (idempotente):
ALTER TABLE turno ADD COLUMN IF NOT EXISTS editado_manual INTEGER NOT NULL DEFAULT 0;
ALTER TABLE turno ADD COLUMN IF NOT EXISTS cubre_barra INTEGER NOT NULL DEFAULT 0;

-- ---------------------------------------------------------------------
--  AUSENCIA  (descanso, licencia, incapacidad, vacaciones)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ausencia (
  id            SERIAL PRIMARY KEY,
  usuario_id    INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  tipo          TEXT    NOT NULL,
  fecha_inicio  TEXT    NOT NULL,
  fecha_fin     TEXT    NOT NULL,
  motivo        TEXT
);

-- ---------------------------------------------------------------------
--  SOLICITUD DE DESCANSO
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS descanso_solicitud (
  id           SERIAL PRIMARY KEY,
  usuario_id   INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  fecha        TEXT    NOT NULL,
  estado       TEXT    NOT NULL DEFAULT 'PENDIENTE',
  motivo       TEXT,
  creado_en    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
--  CUENTA  (acceso al sistema: admin o colaborador)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cuenta (
  id            SERIAL PRIMARY KEY,
  username      TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  es_admin      INTEGER NOT NULL DEFAULT 0,
  usuario_id    INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
  nombre        TEXT,
  sede_id       INTEGER REFERENCES sede(id) ON DELETE CASCADE  -- NULL = admin general (ve todo); con valor = admin de esa sede
);
-- Para bases existentes (idempotente):
ALTER TABLE cuenta ADD COLUMN IF NOT EXISTS sede_id INTEGER REFERENCES sede(id) ON DELETE CASCADE;

-- ---------------------------------------------------------------------
--  SUGERENCIA  (peticiones previas a la generación del horario)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sugerencia (
  id              SERIAL PRIMARY KEY,
  sede_id         INTEGER REFERENCES sede(id)    ON DELETE CASCADE,
  usuario_id      INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
  tipo            TEXT NOT NULL,
  turno           TEXT,
  otro_usuario_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
  texto           TEXT,
  activa          INTEGER NOT NULL DEFAULT 1,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
--  INDUCCION  (colaborador nuevo + mentor que lo acompaña)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS induccion (
  id           SERIAL PRIMARY KEY,
  usuario_id   INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  mentor_id    INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
  fecha_inicio TEXT,
  fecha_fin    TEXT,
  obs          TEXT,
  activa       INTEGER NOT NULL DEFAULT 1
);

-- ---------------------------------------------------------------------
--  DEMANDA  (demanda operativa: refuerzo por franja y rol)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS demanda (
  id          SERIAL PRIMARY KEY,
  sede_id     INTEGER NOT NULL REFERENCES sede(id) ON DELETE CASCADE,
  dia_semana  INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  hora_inicio TEXT NOT NULL,
  hora_fin    TEXT NOT NULL,
  rol_id      INTEGER REFERENCES rol(id) ON DELETE CASCADE,
  personas    INTEGER NOT NULL DEFAULT 1,
  prioridad   TEXT NOT NULL DEFAULT 'MEDIA',
  obs         TEXT,
  activa      INTEGER NOT NULL DEFAULT 1
);

-- ---------------------------------------------------------------------
--  RESTRICCION  (restricciones múltiples por colaborador)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS restriccion (
  id           SERIAL PRIMARY KEY,
  usuario_id   INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  tipo         TEXT NOT NULL,
  turno        TEXT,
  fecha_inicio TEXT,
  fecha_fin    TEXT,
  dias_semana  TEXT,
  hora_inicio  TEXT,
  hora_fin     TEXT,
  estado       TEXT DEFAULT 'APROBADA',
  obs          TEXT,
  activa       INTEGER NOT NULL DEFAULT 1,
  creado_en    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
--  CONTINGENCIAS OPERATIVAS (novedades, historial, snapshot original)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contingencia (
  id           SERIAL PRIMARY KEY,
  sede_id      INTEGER NOT NULL REFERENCES sede(id) ON DELETE CASCADE,
  usuario_id   INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  fecha        TEXT NOT NULL,
  fecha_fin    TEXT,
  motivo       TEXT,
  obs          TEXT,
  estado       TEXT NOT NULL DEFAULT 'ABIERTA',
  reemplazo_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
  creado_en    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS historial_cambio (
  id                  SERIAL PRIMARY KEY,
  programacion_id     INTEGER REFERENCES programacion(id) ON DELETE CASCADE,
  contingencia_id     INTEGER REFERENCES contingencia(id) ON DELETE SET NULL,
  fecha_hora          TIMESTAMPTZ NOT NULL DEFAULT now(),
  usuario_afectado_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
  reemplazo_id        INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
  responsable         TEXT,
  motivo              TEXT,
  turno_anterior      TEXT,
  turno_nuevo         TEXT
);

CREATE TABLE IF NOT EXISTS turno_original (
  id              SERIAL PRIMARY KEY,
  programacion_id INTEGER NOT NULL REFERENCES programacion(id) ON DELETE CASCADE,
  usuario_id      INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  fecha           TEXT NOT NULL,
  hora_inicio     TEXT NOT NULL,
  hora_fin        TEXT NOT NULL
);

-- ---------------------------------------------------------------------
--  VENTA  (histórico de ventas importado: filas crudas, campos opcionales)
--  Infra para análisis/predicción de demanda. Las predicciones se activan
--  cuando hay datos cargados; aquí solo se importa, valida y almacena.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS venta_importacion (
  id         SERIAL PRIMARY KEY,
  sede_id    INTEGER REFERENCES sede(id) ON DELETE SET NULL,
  archivo    TEXT,
  filas      INTEGER NOT NULL DEFAULT 0,
  estado     TEXT    NOT NULL DEFAULT 'IMPORTADA',
  mapeo      TEXT,
  creado_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS venta (
  id             SERIAL PRIMARY KEY,
  importacion_id INTEGER REFERENCES venta_importacion(id) ON DELETE CASCADE,
  sede_id        INTEGER REFERENCES sede(id) ON DELETE SET NULL,
  fecha          TEXT    NOT NULL,
  hora           INTEGER,
  valor          REAL,
  pedidos        INTEGER,
  producto       TEXT,
  categoria      TEXT,
  canal          TEXT,
  pedido_ref     TEXT
);

-- Índices útiles
CREATE INDEX IF NOT EXISTS idx_venta_sede_fecha ON venta(sede_id, fecha);
CREATE INDEX IF NOT EXISTS idx_turno_usuario  ON turno(usuario_id, fecha);
CREATE INDEX IF NOT EXISTS idx_turno_prog     ON turno(programacion_id);
CREATE INDEX IF NOT EXISTS idx_usuario_sede   ON usuario(sede_id);
CREATE INDEX IF NOT EXISTS idx_cobertura_sede ON cobertura_requerida(sede_id, dia_semana);
