# Diseño · Refuerzo automático de barra (solo Wings · FASE 7.5)

Fecha: 2026-12-22
Estado: implementado

## Intención y porqué
La **barra** debe estar atendida de **apertura a cierre del salón**, pero en Wings
solo hay **un AUX. BARRA** (rol 8; hoy JULIAN OCAMPO en WINGZ Alpes). Si ese día él
**cierra**, la barra queda sin abrir por la mañana (y viceversa); no puede ser la
misma persona. Hoy el motor no modela esto: la barra solo la cubre su titular, y en
los tramos que él no toca queda descubierta.

Queremos que (a) el admin **defina qué colaboradores pueden cubrir barra** y (b) el
motor **asigne automáticamente** a un apto el tramo de barra que el titular no cubre,
según el horario del titular.

## Objetivos
- Marca por colaborador **`apto_barra`**, que el admin activa en la ficha del
  colaborador.
- Tras generar el horario, **garantizar continuidad de barra**: el titular cubre su
  bloque; el tramo no cubierto de la ventana de barra lo toma un **apto que YA esté
  trabajando** ese tramo, marcando ese tramo de su turno como barra.
- Si el titular **descansa**, un apto cubre **toda** la ventana de barra ese día.
- Si **ningún apto** está trabajando el tramo a reforzar → **aviso** "barra sin
  cubrir [tramo]" (no se altera rotación ni descansos).
- Respeta todo lo existente: restricciones, rotación (7.1), descansos, multi-sede,
  demanda.

## No-objetivos (anti-goals)
- **No** reprograma ni cambia descansos/rotación para forzar cobertura (fue la opción
  descartada por el usuario: "cubrir si hay; si no, avisar").
- **No** aplica a otros roles (solo barra) ni crea un concepto de marca/empresa.
- No parte el turno del titular ni cambia su colocación.

## Decisiones
- **Alcance "solo Wings" = por datos.** La pasada de barra actúa en una sede solo si
  hay un **titular de barra** (alguien con rol 8) y **≥1 apto_barra** marcado. Como
  solo Wings configurará esto, queda "solo Wings" sin inventar una entidad de marca.
  (Alternativa si luego entra otra empresa con reglas distintas: un toggle por sede
  `refuerzo_barra`; se añade entonces, no ahora.)
- **Elegibilidad:** `usuario.apto_barra INTEGER NOT NULL DEFAULT 0`, editable en la
  ficha del colaborador (casilla, como `es_nuevo`). Puede marcarse a cualquier
  colaborador activo del salón (en la práctica, asesores).
- **Representación:** `turno.cubre_barra INTEGER NOT NULL DEFAULT 0`. Si el bloque
  del apto excede el tramo de barra, se **parte** (tramo de barra marcado
  `cubre_barra=1` + resto con su rol normal). El horario/reporte muestra ese tramo
  como barra y por quién.
- **Avisos:** el resultado de `generar` y el reporte incluyen una lista de "barra sin
  cubrir" por día y tramo.

## Enfoque (un solo camino sensato)
**Pasada de continuidad de barra, post-generación**, en `aforoService.generar`
(después de colocar todos los turnos del día):
1. Ventana de barra del día = `[apertura, cierre]` del salón (el mismo `open/close`
   que ya usa el motor).
2. Bloque(s) del titular (rol 8) ese día → horas de barra ya cubiertas.
3. Tramos no cubiertos = ventana − bloque del titular (hueco de apertura, de cierre,
   o toda la ventana si el titular descansa).
4. Para cada tramo no cubierto: buscar un `apto_barra` que **ya tenga turno** ese día
   solapando el tramo. Marcar la parte solapada como barra (`cubre_barra=1`),
   partiendo su turno si hace falta. Elegir entre varios aptos: el que cubra más del
   tramo / entre antes; empates por rotación justa.
5. Si no hay apto en el tramo → registrar aviso "barra sin cubrir [día, tramo]".

**Alternativas descartadas:**
- *Barra como demanda por-hora con pool ampliado* (meter aptos en el pool de rol 8):
  invasivo al greedy y mezcla roles entre áreas.
- *Forzar asignación alterando descansos/entradas*: la opción que el usuario rechazó.

## Archivos afectados (orientativo)
- `backend/db/schema.sql` — `usuario.apto_barra`, `turno.cubre_barra` (+ ALTER
  idempotente).
- `backend/src/models/usuario.js` — persistir `apto_barra` (select/create/update).
- `backend/src/services/aforoService.js` — pasada de continuidad + avisos en reporte.
- `frontend/src/features/colaboradores/ColaboradorForm.jsx` — casilla "apto barra".
- Reporte/horario (frontend) — mostrar tramo de barra y avisos.

## Qué queda al constructor
- Regla fina de desempate entre aptos y el corte exacto al partir el turno del apto.
- Presentación del badge "barra" y de los avisos en el frontend.
