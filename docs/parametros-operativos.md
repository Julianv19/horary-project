# Parámetros operativos (FASE 6.1)

Parámetros editables por el administrador que convierten la demanda esperada en
necesidad de personal. Cuando **no haya datos de ventas suficientes**, el sistema
usa estos parámetros como base (es el *fallback* previsto por el diseño).

## Qué ya existe en el sistema

La mayoría de los parámetros de la FASE 6.1 ya están implementados y son editables:

| Parámetro | Dónde se configura |
|---|---|
| Horarios de apertura y cierre | Horario de sede (`sede_horario`) |
| Reglas de cobertura / personal mínimo por franja | **Cobertura requerida** (`cobertura_requerida`): personas por rol, día y hora |
| Necesidades específicas por franja | **Demanda operativa** (catálogo `demanda`): refuerzo por rol, día y rango horario, con prioridad |

## Parámetro nuevo: productividad por cargo

Se añade un único parámetro nuevo, por **rol/cargo**:

- **Pedidos/hora (capacidad)** — `rol.pedidos_hora` (número, opcional).
  Cantidad de pedidos que un colaborador de ese cargo puede atender por hora.

Se edita en **Catálogos → Roles**, en el campo *"Pedidos/hora (capacidad)"*.

### Para qué sirve

Es el factor que, más adelante (FASE 6.2), permitirá convertir los **pedidos
esperados** de una franja en el **número de colaboradores** necesarios de cada
cargo:

```
personal estimado (rol, franja) ≈ pedidos esperados (franja) / pedidos_hora (rol)
```

El resultado se compara con la cobertura requerida y nunca sustituye las reglas
laborales: sigue respetando restricciones, vacaciones, incapacidades, descansos
y las reglas administrativas existentes.

## Pendiente (requiere datos de ventas)

El cálculo que consume este parámetro (pedidos esperados → personal por cargo)
se activa en la **FASE 6.2**, cuando existan ventas cargadas y la capa de
predicción (FASE 5.2–5.4). Hasta entonces `pedidos_hora` se guarda pero no se
usa todavía.
