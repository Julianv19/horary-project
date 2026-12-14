# Diseño: administradores por sede (multi-tenant)

## Intención y porqué
Hoy cualquier cuenta con `es_admin` ve y gestiona **todas** las sedes. Se quiere
que cada sede tenga un administrador que solo vea y gestione **su** sede
(colaboradores, horarios, cobertura, ventas, descansos, etc.), sin ver ni tocar
las demás, y un **admin general** que siga viendo todo (comportamiento actual).

## Objetivos
- Aislar por sede todos los datos operativos para los admins de sede.
- Conservar el acceso total del admin general.
- Que el admin general cree y gestione los admins de sede desde una pantalla.

## No-objetivos (aplazados, se nombran)
- Que los admins de sede editen catálogos globales (roles/áreas/jornadas/patrones)
  o la demanda operativa: **solo el admin general**.
- Multi-sede por admin (un admin con varias sedes, pero no todas): no por ahora.
- Roles más finos que "general" vs "de una sede".

## Anti-objetivo
- Que el aislamiento dependa solo de ocultar cosas en la interfaz. **La frontera
  es el backend**: un admin de sede no puede leer ni escribir datos de otra sede
  aunque manipule la URL o el cuerpo de la petición.

## Modelo de datos
- `ALTER TABLE cuenta ADD COLUMN sede_id INTEGER REFERENCES sede(id) ON DELETE CASCADE;`
  (nullable, idempotente con `ADD COLUMN IF NOT EXISTS`).
  - `sede_id IS NULL` + `es_admin=1` → **admin general** (ve todo).
  - `sede_id = X` + `es_admin=1` → **admin de la sede X**.
- La cuenta `admin` sembrada queda con `sede_id NULL` (general).

## Enfoque (backend = la frontera real)
`req.cuenta` ya se carga por sesión con `SELECT *`, así que `req.cuenta.sede_id`
está disponible en cada petición. Se añade un helper único `lib/scope.js`:

```js
// Sede efectiva: si la cuenta está atada a una sede, SIEMPRE esa (ignora lo pedido).
export function sedeEfectiva(req, pedida) {
  const propia = req.cuenta?.sede_id;
  if (propia) return propia;
  return pedida != null && pedida !== '' ? Number(pedida) : null;
}
// Escrituras / acceso por id: 403 si la cuenta de sede toca otra sede.
export function exigirSede(req, sedeDelRecurso) {
  const propia = req.cuenta?.sede_id;
  if (propia && Number(sedeDelRecurso) !== propia) {
    const e = new Error('No autorizado para esta sede.'); e.status = 403; throw e;
  }
}
// Middleware para rutas solo del admin general (catálogos, patrones, admins).
export function requireGeneralAdmin(req, res, next) { ... es_admin && sede_id == null ... }
```

Aplicación por tipo de endpoint:
- **Lecturas por sede** (aforo, cobertura, dominicales, ventas, dashboard, demanda):
  `sedeId = sedeEfectiva(req, req.query.sede ?? req.body.sede_id) ?? porDefecto`.
- **Listas de sede** (desplegables / `opciones`, lista de sedes): se filtran a la
  propia cuando `sede_id` está definido (helper `sedesVisibles(req)`).
- **colaboradores**: `list` filtra por sede (`Usuario.listar(sedeEfectiva(req,null))`);
  `create` fuerza la sede propia; `get/update/remove/:id` y restricciones:
  `exigirSede(req, usuario.sede_id)`.
- **sugerencias / descansos / incapacidades / contingencias**: `list` filtra por
  sede; `create` fuerza sede; ops `/:id` cargan el registro y `exigirSede` según
  su sede (directa o vía `usuario.sede_id`).
- **Solo admin general** (`requireGeneralAdmin`): catálogos (sedes, áreas, roles,
  jornadas, demanda, inducciones), patrones y la nueva pantalla de admins.

## Sesión / frontend
- `authApiController.toPublic` expone `sedeId: cuenta.sede_id ?? null`.
- `useAuth` expone `sedeId` y `esGeneral` (= `sedeId == null`).
- `AppLayout`: construye el menú según el rol — oculta Catálogos, Patrones,
  Sedes y Administradores cuando no es general. El selector de sede ya mostrará
  una sola opción (el backend filtra la lista de sedes).
- `ProtectedRoute`: redirige a los admins de sede fuera de las rutas solo-general
  (el backend igual responde 403).

## Pantalla de administradores (admin general)
- `Cuenta`: `listarAdmins()`, `crearAdmin({username,password,sede_id})`,
  `actualizarAdmin(id,{username,sede_id,password?})`, `eliminar(id)`. Contraseñas
  con `hashPassword`; nunca se devuelve el hash.
- Controlador + rutas bajo `requireGeneralAdmin`.
- Página `features/admins` (lista + alta/edición con usuario, contraseña y sede o
  "General"). Página dedicada (no `CrudForm` genérico) por el manejo de contraseña.

## Qué puede romper (alcance a cuidar)
- Un endpoint por sede sin el helper = fuga entre sedes. Hay que cubrirlos todos.
- No cambiar el comportamiento del admin general (sede NULL = todo, como hoy).
- `mi-horario` (colaborador) ya se limita a su propio usuario; no se toca.

## Verificación
- Test de `lib/scope.js` (`sedeEfectiva` fuerza la sede propia; `exigirSede` lanza
  403 en otra sede) y del filtro `Usuario.listar(sedeId)`.
- En vivo: iniciar sesión como admin de sede e intentar ver colaboradores y aforo
  de otra sede → lista vacía / 403; el admin general sigue viendo todo.
