# Diseño · Programación flexible (rotación justa · periodo 7/15 · edición manual)

Fecha: 2026-12-14
Estado: aprobado pendiente

## Intención y porqué
El generador de horarios (`backend/src/services/aforoService.js`) hoy produce
semanas de 7 días con rotación débil: dentro de la semana, el "aperturista" de
cada rol es siempre el mismo colaborador, así que tiende al mismo turno todos
los días. Además el administrador no puede ajustar a mano el resultado, y no
existe la programación quincenal. El objetivo es un módulo flexible: turnos
rotativos y justos, planificación semanal o quincenal con cumplimiento de horas
por tipo de jornada, y control manual sobre los ajustes, **sin perder ninguna
regla ni funcionalidad existente**.

Se construyen **de una en una**, en este orden (cada una su commit y
verificación): (1) rotación, (2) periodo 7/15, (3) edición manual.

## Objetivos
- Rotación: repartir equitativamente aperturas/cierres y días de descanso;
  evitar que un colaborador tenga el mismo turno toda la semana; rotar entre
  colaboradores según cargo, disponibilidad y restricciones.
- Periodo: el admin elige 7 o 15 días. 15 días = **dos semanas (14 días)**;
  objetivo de horas = 2× el objetivo semanal del colaborador (prorrateo por
  tipo de jornada, dinámico, no valor fijo global). Validar cumplimiento de
  horas antes de confirmar.
- Edición manual: el admin de sede y el general pueden cambiar colaborador,
  hora de entrada/salida, descansos y asignaciones de un turno; se valida
  contra restricciones/disponibilidad; se distingue visualmente lo editado a
  mano de lo automático.

## No-objetivos / anti-objetivos
- No optimización global (el motor sigue siendo heurístico voraz y transparente).
- No preservar ediciones manuales al **regenerar**: regenerar crea un plan nuevo
  desde cero y descarta las ediciones, **avisando antes** (decisión del usuario).
- No editor drag-and-drop: la edición es por turno (formulario/celda), reusando
  la vista actual.
- 15 días no es 15 exactos: es quincena = 2 semanas (decisión del usuario).
- No tocar aislamiento multi-sede, reglas obligatorias, patrones, contingencias,
  inducciones, sugerencias ni demanda: todo se respeta igual.

## Restricciones
- Las reglas obligatorias (restricciones médicas, incapacidades, vacaciones,
  descansos aprobados, reparto administrativo mañana/tarde-noche) **nunca** se
  incumplen por rotación ni por cuadrar horas.
- Postgres vía shim `db.prepare().run/get/all`; migraciones idempotentes en
  `schema.sql` (`ALTER TABLE ... ADD COLUMN IF NOT EXISTS`).
- Despliegue desde `main`; sin ramas/PR.

## Enfoques considerados

### Feature 1 — Rotación
- **A (elegido): offset por día/semana sobre el escalonado existente.** El
  motor ya escalona apertura/cierre con `mejorVentana(..., nth)` (par = abre,
  impar = cierra) y rota el descanso con `ordenPreferencia(dias, idx)`. Basta
  sumar el índice de día y de semana al `nth` que se pasa a `mejorVentana` (el
  mismo colaborador alterna abrir/cerrar entre días y semanas, y entre
  colaboradores rota quién abre) y sumar el índice de semana a
  `ordenPreferencia` (el día de descanso rota semana a semana). La cobertura se
  preserva: `nth` solo desempata por cercanía al ideal, nunca baja el `score` de
  demanda. Cambio mínimo, bajo riesgo.
- **B (descartado): reescribir la colocación con un objetivo de equidad
  explícito** (contadores históricos de aperturas/cierres por colaborador).
  Mucho más código y riesgo de regresión en cobertura; el histórico de equidad
  se puede añadir después si A no basta.

### Feature 2 — Periodo 7/15
- **A (elegido): parametrizar el nº de días.** `programacion` gana columna
  `dias` (7 por defecto). `fechasSemana(inicio)` → generar la lista según `dias`;
  los bucles `0..6` de `generar`/`reporte`/`validar` pasan a `fechas.length`;
  el objetivo de horas se prorratea ×(dias/7). Una sola fila de `programacion`
  cubre los 14 días. Reusa toda la vista y modelo; la clave `UNIQUE(sede,
  semana_inicio)` sigue valiendo.
- **B (descartado): dos programaciones semanales enlazadas.** Duplica estado y
  complica reporte/horas repartidas entre dos filas.

### Feature 3 — Edición manual
- **A (elegido): flag + endpoints de edición por turno.** `turno` gana
  `editado_manual BOOLEAN DEFAULT false`. Endpoints para editar/crear/borrar un
  turno de una programación (admin de sede y general, con guardas de sede),
  validando con `evaluarRestricciones`/`validar` ya existentes. El reporte expone
  el flag; la vista marca lo editado a mano. Regenerar limpia todo (como hoy).
- **B (descartado): tabla de "ajustes" aparte.** Estado paralelo innecesario;
  el flag en `turno` basta.

## Lo que decide cada feature (resumen)
- F1: dónde exactamente sumar los offsets de día/semana y el test que prueba que
  un colaborador libre alterna abrir/cerrar entre días.
- F2: columna `dias`; selector 7/15 en `PreGenerarModal`; prorrateo de horas en
  `horasObjetivoDia`/objetivo semanal; validación de horas antes de confirmar;
  render de 14 días en la vista; export Excel a 14 días.
- F3: columna `editado_manual`; endpoints + API frontend; UI de edición por
  turno en la vista del horario; validación; distinción visual; aviso al
  regenerar.

## Lo que queda al constructor
Cada feature tendrá su plan detallado (writing-plans) con los archivos exactos,
los tests y la verificación (tests backend, build frontend, prueba en vivo en
localhost con las tres sedes reales: 1 Alpes, 3 Campestre, 4 Usaquén).
