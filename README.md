# FRISBY — Horarios y aforo

Aplicación para administrar la programación de turnos y el aforo de un restaurante.
Monorepo con dos paquetes independientes:

```
.
├── backend/          API JSON (Node + Express + SQLite)
│   ├── src/
│   │   ├── config/       configuración y acceso a la base de datos
│   │   ├── lib/          utilidades puras (fechas, CSV, restricciones, contraseñas)
│   │   ├── middleware/   sesión/autenticación y cabeceras de seguridad
│   │   ├── models/       acceso a datos por entidad
│   │   ├── services/     lógica de dominio (motor de aforo, etc.)
│   │   ├── controllers/  controladores de la API (controllers/api)
│   │   ├── routes/       enrutado de la API (/api)
│   │   └── app.js        servidor Express
│   ├── db/           esquema, seed y migraciones SQLite
│   └── tests/        pruebas unitarias (node:test)
└── frontend/         SPA React (Vite)
    └── src/
        ├── app/          composición y enrutado
        ├── shared/       servicios, hooks, componentes y layout reutilizables
        ├── features/     un módulo por funcionalidad
        └── styles/       tokens de diseño y estilos globales
```

El frontend React es la única interfaz; se comunica con el backend exclusivamente
por la API JSON en `/api` (sesión por cookie, mismo origen).

## Puesta en marcha

### Backend (API)

```bash
cd backend
npm install
cp .env.example .env   # pon tu DATABASE_URL de Neon (o un Postgres local)
npm run db:init        # crea el esquema y siembra datos de ejemplo
npm run dev            # servidor en http://localhost:3000
```

Variables de entorno en `backend/.env` (ver `backend/.env.example`):
`DATABASE_URL` (Postgres/Neon, obligatorio), `SESSION_SECRET`, `CORS_ORIGIN`
(solo en producción), `PORT`, `NODE_ENV`.

### Frontend (SPA)

```bash
cd frontend
npm install
npm run dev         # Vite en http://localhost:5173, con proxy de /api al backend
```

En desarrollo, abre el frontend (`:5173`); Vite redirige `/api` al backend
(`:3000`) manteniendo la sesión por cookie en el mismo origen.

Para producción, `npm run build` en `frontend/` genera `frontend/dist`, que el
backend sirve automáticamente si existe.

## Pruebas

```bash
cd backend && npm test      # pruebas unitarias del dominio (node:test)
```

## Stack

- **Backend:** Node.js (ESM), Express, express-session, PostgreSQL (`pg`).
- **Frontend:** React, React Router, Vite.

## Despliegue (Neon + Render + Cloudflare Pages)

- **Base de datos — Neon:** crea un proyecto Postgres y copia su cadena de
  conexión (`DATABASE_URL`).
- **Backend — Render:** servicio web con `rootDir: backend` (ver `render.yaml`).
  Build `npm install && npm run db:init`, start `npm start`. Variables:
  `DATABASE_URL` (Neon), `SESSION_SECRET`, `CORS_ORIGIN` (la URL del frontend).
  Render inyecta `PORT`.
- **Frontend — Cloudflare Pages:** raíz `frontend`, build `npm run build`,
  salida `dist`. Variable `VITE_API_URL` = URL del backend en Render.

Como el frontend y el backend quedan en dominios distintos, la sesión viaja en
una cookie `SameSite=None; Secure` y el backend habilita CORS con credenciales
para `CORS_ORIGIN`.

> Nota: el plan gratuito de Render duerme el servicio tras inactividad; la
> primera petición tras el reposo puede tardar ~30 s.
