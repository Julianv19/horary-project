# Identidad de marca — Turnia

Fecha: 2026-12-13 · Estado: propuesta (pendiente de aprobación)

## Intención y porqué

El software no tiene autorización para usar la marca Frisby. Necesita una
identidad propia, profesional y cálida, que lo posicione como producto comercial
de **planificación de turnos para restaurantes** (no un proyecto académico ni una
plantilla administrativa genérica). La marca debe integrarse en el frontend y en
los documentos exportados (Excel), y servir de base visual para el rediseño de UI
(FASE 2) y el panel de análisis (FASE 7).

## Nombre

**Turnia** — inventado, de "turno". Tono SaaS moderno, fácil de pronunciar y
recordar, diferenciado por completo de Frisby.

- Tagline: "turnos inteligentes para tu restaurante".
- Nota legal: **no verificado como marca registrada**. Antes de uso comercial en
  firme, hacer búsqueda de marca (SIC en Colombia / registro local).

## Objetivos / No-objetivos / Anti-objetivos

- **Objetivos:** marca propia reconocible; paleta y tipografía reutilizables como
  base del design system; logo adaptable a varios tamaños (app, favicon, Excel);
  personaje cálido que humaniza el producto.
- **No-objetivos:** rediseñar aún las vistas (eso es FASE 2); animaciones; manual
  de marca extenso.
- **Anti-objetivos:** parecerse al rojo/amarillo de Frisby; reutilizar mascota o
  recursos de Frisby; un personaje que estorbe la lectura del horario.

## Restricciones

- Sin dependencia de activos de Frisby.
- Assets originales en SVG (escalables, ligeros, fáciles de versionar en git).
- Colores como variables CSS centralizadas en `frontend/src/styles/global.css`,
  compatibles con los componentes existentes (`Button`, `DataTable`, etc.).
- Contraste suficiente para accesibilidad (texto sobre color: usar tono "strong").

## Enfoques considerados

1. **Símbolo abstracto / isotipo** (sin personaje). Más corporativo y neutro.
   Descartado: el usuario pidió explícitamente un personaje cálido.
2. **Personaje separado del logo** (mascota al lado de un wordmark neutro).
   Válido, pero el personaje queda "decorativo".
3. **Personaje = función (elegido).** El vientre del personaje ("Cuadri") ES la
   planilla de turnos, con celdas de color = turnos asignados. El personaje
   comunica lo que hace el producto, no solo acompaña. Cálido y diferenciable.

**Elegido:** enfoque 3, bajo el nombre Turnia, con la paleta cálida terracota.

## Decisiones de diseño

### Paleta (tokens CSS a crear)

| Token | Hex | Uso |
|---|---|---|
| `--color-primary` | `#E26A4D` | Terracota — color de marca, acentos primarios |
| `--color-primary-strong` | `#B8503C` | Texto/borde sobre terracota, sombras del personaje |
| `--color-teal` | `#1D9E75` | Acento: estado "trabajando/cubierto", turnos |
| `--color-teal-soft` | `#E8F5EF` | Fondo suave de estado positivo |
| `--color-amber` | `#EF9F27` | Acento: cierre, atención, picos de demanda |
| `--color-cream` | `#FDF6EC` | Fondo cálido de secciones/hero |
| `--color-ink` | `#2B2A33` | Texto principal |
| `--color-muted` | `#6B6A63` | Texto secundario |
| `--color-border` | `#E7E2D8` | Hairline/separadores |

Estados existentes del sistema (trabajando, descanso, incapacitado, vacaciones,
disponible) se mapearán a esta paleta en FASE 2 — aquí solo se definen las bases.

### Tipografía

- Wordmark y títulos: **Poppins** (geométrica, cálida). Peso 500.
- Cuerpo / UI: **Inter** (o la del sistema como fallback). Pesos 400/500.
- Cargar vía `fonts.googleapis.com`; fallback sans-serif.

### Logo y variantes (entregables FASE 3.3)

Todos en SVG originales:

1. **Logo principal** — mascota "Cuadri" + wordmark "Turnia" + tagline.
2. **Isotipo / marca de app** — cabeza del personaje en cuadrado redondeado
   terracota (para header y app icon).
3. **Favicon** — isotipo simplificado, legible a 16–32 px.
4. **Versión monocromática** — una sola tinta (para impresos / Excel).
5. **Variantes fondo claro y oscuro** — ajuste de tintas para ambos.

### Personaje "Cuadri"

- Forma redondeada, toque de chef (ancla gastronómica, sin marca ajena).
- Vientre = planilla de turnos con celdas teal/ámbar (turnos asignados).
- Expresión cálida (guiño/saludo permitidos en el logo principal; versión neutra
  para usos pequeños).
- Regla: el personaje nunca se superpone a datos del horario en la app.

## Qué queda al constructor

- Generar los 5 assets SVG y colocarlos en `frontend/src/assets/brand/` (o la
  convención de assets que use el frontend).
- Añadir los tokens de color y la carga de fuentes a `global.css` sin romper los
  componentes actuales.
- Reemplazar todas las referencias textuales/visuales a "Frisby" por "Turnia"
  (títulos, encabezados, pie de página, `index.html`, export Excel, README).
- Integrar el favicon y el logo en `AppLayout` y en `index.html`.
- Dejar documentado el uso básico del logo (espaciado mínimo, no deformar).

## Pendiente del usuario

- Confirmar nombre **Turnia** (vs. Cuadrante) — asumido Turnia.
- Verificación de marca registrada antes de uso comercial.
