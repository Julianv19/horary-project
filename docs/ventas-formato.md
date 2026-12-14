# Importar histórico de ventas — formato de datos

Infraestructura de la FASE 5. Permite cargar el histórico de ventas del
restaurante para, más adelante, analizar la demanda y recomendar personal.
**Mientras no haya datos cargados, las predicciones permanecen desactivadas.**

## Cómo importar

Módulo **Ventas · histórico** (menú Programación → Ventas):

1. **Elegir archivo** `.xlsx` o `.csv`. La **primera fila** debe contener los
   nombres de columna.
2. **Analizar** — el sistema detecta las columnas y propone un mapeo.
3. **Mapear** cada campo del sistema a una columna del archivo (la **fecha** es
   obligatoria). No se asume un formato fijo: cada POS exporta distinto.
4. **Revisar datos** — valida tipos, fechas, duplicados y valores; muestra
   errores y avisos **antes** de guardar.
5. **Importar** — guarda solo las filas válidas. Las filas con error se descartan
   (o puedes marcar "importar de todas formas" para omitirlas explícitamente).

## Campos del sistema

| Campo | Obligatorio | Descripción | Formatos aceptados |
|---|---|---|---|
| `fecha` | **Sí** | Día de la venta | `AAAA-MM-DD`, `DD/MM/AAAA`, `DD-MM-AAAA` o fecha de Excel |
| `hora` | No | Hora de la venta | entero `0–23` o `HH:MM` (se toma la hora) |
| `valor` | No | Importe vendido (ingresos) | número; admite `$`, miles con `.` y decimales con `,` (p. ej. `8.000.000` o `44.444,50`) |
| `pedidos` | No | N.º de pedidos / tickets | entero |
| `producto` | No | Producto o ítem | texto |
| `categoria` | No | Categoría o familia | texto |
| `canal` | No | Canal de venta | texto |
| `pedido_ref` | No | Identificador del pedido | texto (se usa para detectar duplicados) |

> Se recomienda incluir al menos **fecha + valor + pedidos**. El sistema trata
> `valor` (ingresos), `pedidos` (demanda) y la carga operativa como dimensiones
> **distintas**: un día puede tener el mismo valor con más pedidos y necesitar
> más personal. Por eso se guardan por separado desde el inicio.

## Validaciones

- **Fecha inválida** → la fila se descarta (error).
- **Valor/pedidos no numéricos** → error (la fila entra con ese campo vacío).
- **Valor/pedidos negativos** → aviso.
- **Fila sin valor ni pedidos** → aviso.
- **Duplicados** (mismo `pedido_ref`, o misma fecha/hora/valor/pedidos) → aviso.

## Detección automática de columnas

El mapeo se sugiere comparando los nombres de columna con sinónimos comunes
(p. ej. `valor`, `venta`, `total`, `importe`, `monto` → **valor**;
`pedidos`, `órdenes`, `tickets`, `transacciones` → **pedidos**). Siempre puedes
corregir el mapeo a mano antes de importar.

## Pendiente (próximas fases, requieren datos cargados)

- Análisis por día de la semana y franja horaria (FASE 5.2).
- Identificación de días similares (FASE 5.3).
- Predicción de ventas/pedidos y carga operativa (FASE 5.4).
- Conversión de demanda en personal por cargo y franja (FASE 6).
- Panel de análisis y visualización (FASE 7).
