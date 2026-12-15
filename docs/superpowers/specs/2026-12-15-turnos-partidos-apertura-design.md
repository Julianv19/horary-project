# Diseño · Turnos partidos y apoyo de apertura (FASE 7.4)

Fecha: 2026-12-15
Estado: implementado (con revisión)

## Revisión 2026-12-15 (pivote a "por demanda")
Tras la primera implementación (marca `usuario.turno_partido` + partir siempre
que el día fuera ancho), el usuario pidió que **el sistema decida cuándo partir
según la demanda**, no una marca por persona. Cambios respecto al diseño de abajo:
- **Se quita la marca de aptitud.** El motor puede partir a cualquier colaborador
  sin turno fijo ni patrón.
- **La demanda decide.** Al colocar a cada persona, el motor compara la demanda
  cubierta por un **bloque único** vs **dos bloques** (`partirJornada`, ambos por
  demanda) y parte **solo si dos bloques cubren más** (dos picos con valle en
  medio). Sin demanda configurada (`cobertura_requerida` vacía o plana) → bloque
  único. Depende de que la sede tenga cobertura con picos de almuerzo y noche.
- Lo demás (no partir a quien tiene turno fijo/patrón, rotación, multi-sede,
  edición manual como válvula de escape) se mantiene.

## Intención y porqué
En el restaurante real, varias personas trabajan **turno partido**: un bloque en
el pico de almuerzo (~12:00–15:00) y otro en el pico de noche (~18:00–22:30),
con un hueco en la tarde floja (~15:00–18:00). Así cubren apertura/almuerzo y
cierre sin sobre-personal en la tarde. Además, en la **apertura** uno entra a las
10:00 y en **cocina** otro apoya a las 11:00; en **salón** las entradas se
escalonan flexibles (11/12/13). Hoy el generador automático pone un solo bloque
contiguo por persona (los partidos solo existen vía patrones fijos) y no modela
el apoyo de apertura. Queremos que el motor produzca estos patrones reales.

Referencia: semana real WINGZ Alpes 14–20 dic 2026 (imágenes aportadas por el
usuario).

## Objetivos
- Turnos partidos automáticos para colaboradores **marcados** como aptos: dos
  bloques (almuerzo + noche) cubriendo los dos picos, con hueco en la tarde.
- Apertura: en **cocina** un apoyo entra ~1h después del que abre (10 → 11). En
  **salón** las entradas se escalonan 11/12/13 (ya hay escalonado; se afina).
- Respetar TODO lo existente: restricciones, turno fijo, patrones, ausencias,
  rotación (FASE 7.1), aislamiento multi-sede, cobertura/demanda, horas de jornada.

## Decisiones (mías, confirmables)
- **Marca de aptitud = por colaborador**: columna `usuario.turno_partido`
  (booleano). Se marca a los pocos que parten (fiel a la referencia: parten
  personas concretas). Editable en el formulario de colaborador. (El usuario
  eligió "marca por colaborador/cargo"; elijo por colaborador por ser el grano
  real; si prefieres por cargo, se mueve a `rol`.)
- **Cuándo parte**: un colaborador apto parte en sus días de trabajo **solo si
  su ventana del día es ancha** (p. ej. target ≥ 4h y ventana ≥ ~8h); si no,
  bloque único. Las excepciones (no partir un sábado lleno) se resuelven con la
  **edición manual** (FASE 7.3) — sinergia, sin heurística frágil.
- **Colocación de los dos bloques**: bloque mañana en [apertura .. ~tarde] y
  bloque noche anclado al **cierre**, cada uno ~mitad del target, posición fina
  por demanda (se reutiliza `mejorVentana` en cada mitad). El hueco queda en la
  tarde floja. Nunca para quien tiene turno fijo (admin/mañana/tarde), patrón o
  restricción que lo impida.
- **Apoyo de apertura en cocina**: el segundo colaborador de cocina del día entra
  en `apertura+1` (11:00). Se hace afinando el escalonado existente para cocina.
- **Salón**: se mantiene el escalonado (entradas 11/12/13), sin forzar apoyo a
  las 11.

## No-objetivos / anti-objetivos
- No decidir solos por demanda quién parte (el usuario pidió marca explícita).
- No partir a quien no está marcado, ni a quien tiene turno fijo/patrón.
- No tocar el export, la vista ni el reporte salvo que el bloque extra ya se
  reporta solo (el reporte ya soporta varios segmentos por persona/día).
- No romper los tests ni el comportamiento de quien no es apto (sigue en bloque
  único).

## Enfoques considerados
- **A (elegido): marca `usuario.turno_partido` + colocación de 2 bloques en el
  motor.** Reutiliza `mejorVentana` por mitad y el reporte multi-segmento ya
  existente. Predecible, fiel, respeta todas las reglas. Cambio acotado al
  `plan`/colocación de `aforoService.generar`.
- **B (descartado): el motor decide solo por demanda quién parte.** Más código y
  menos predecible; la realidad es criterio humano.
- **C (descartado): solo patrones.** Ya existe y es rígido; no se adapta a
  demanda/rotación/restricciones.

## Lo que queda al constructor
Plan detallado (archivos exactos, tests, verificación en vivo con la semana real
como referencia visual). Puntos a cuidar: que el bloque noche no se solape con el
hueco, que el target de horas se reparta sin exceder jornada, y que un apto sin
ventana suficiente caiga a bloque único.
