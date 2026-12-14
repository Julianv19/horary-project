// =====================================================================
//  api.js — Router de la API JSON que consume el frontend React (SPA)
// =====================================================================
import { Router } from 'express';
import multer from 'multer';
import * as authApi from '../controllers/api/authApiController.js';
import * as ventasApi from '../controllers/api/ventasApiController.js';
import * as dashboardApi from '../controllers/api/dashboardApiController.js';
import * as colaboradoresApi from '../controllers/api/colaboradoresApiController.js';
import { catalogos, opciones as opcionesCatalogos } from '../controllers/api/catalogosApiController.js';
import * as aforoApi from '../controllers/api/aforoApiController.js';
import * as sugerenciasApi from '../controllers/api/sugerenciasApiController.js';
import * as descansosApi from '../controllers/api/descansosApiController.js';
import * as incapacidadesApi from '../controllers/api/incapacidadesApiController.js';
import * as coberturaApi from '../controllers/api/coberturaApiController.js';
import * as contingenciasApi from '../controllers/api/contingenciasApiController.js';
import * as restriccionesApi from '../controllers/api/restriccionesApiController.js';
import * as patronesApi from '../controllers/api/patronesApiController.js';
import * as miHorarioApi from '../controllers/api/miHorarioApiController.js';
import * as dominicalesApi from '../controllers/api/dominicalesApiController.js';

// Exige sesión iniciada; responde 401 JSON (no redirige como el EJS).
function requireAuth(req, res, next) {
  if (!req.cuenta) return res.status(401).json({ error: 'No autenticado.' });
  next();
}
function requireAdmin(req, res, next) {
  if (!req.cuenta) return res.status(401).json({ error: 'No autenticado.' });
  if (!req.cuenta.es_admin) return res.status(403).json({ error: 'Solo administradores.' });
  next();
}

// Carga de archivos en memoria (ventas); límite 10 MB.
const subirArchivo = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const api = Router();

// --- Autenticación ---
api.post('/auth/login', authApi.login);
api.get('/auth/me', authApi.me);
api.post('/auth/logout', authApi.logout);

// --- Tablero ---
api.get('/dashboard', requireAuth, dashboardApi.index);

// --- Mi horario (vista del colaborador, cualquier cuenta autenticada) ---
api.get('/mi-horario', requireAuth, miHorarioApi.index);

// --- Colaboradores (CRUD) ---  (/opciones antes de /:id)
api.get('/colaboradores/opciones', requireAdmin, colaboradoresApi.opciones);
api.get('/colaboradores', requireAdmin, colaboradoresApi.list);
api.get('/colaboradores/:id', requireAdmin, colaboradoresApi.get);
api.post('/colaboradores', requireAdmin, colaboradoresApi.create);
api.put('/colaboradores/:id', requireAdmin, colaboradoresApi.update);
api.delete('/colaboradores/:id', requireAdmin, colaboradoresApi.remove);

// --- Restricciones por colaborador (sub-recurso) ---
api.get('/colaboradores/:id/restricciones', requireAdmin, restriccionesApi.list);
api.post('/colaboradores/:id/restricciones', requireAdmin, restriccionesApi.create);
api.delete('/colaboradores/:id/restricciones/:rid', requireAdmin, restriccionesApi.remove);
api.post('/colaboradores/:id/restricciones/:rid/toggle', requireAdmin, restriccionesApi.toggle);
api.post('/colaboradores/:id/restricciones/:rid/estado', requireAdmin, restriccionesApi.estado);

// --- Aforo (horario semanal) ---  (rutas específicas antes de la genérica /aforo)
api.get('/aforo/reporte', requireAdmin, aforoApi.reporte);
api.get('/aforo/export.csv', requireAdmin, aforoApi.exportCsv);
api.get('/aforo/export.xlsx', requireAdmin, aforoApi.exportXlsx);
api.get('/aforo', requireAdmin, aforoApi.index);
api.post('/aforo/generar', requireAdmin, aforoApi.generar);
api.post('/aforo/publicar', requireAdmin, aforoApi.publicar);

// --- Sugerencias y solicitudes previas ---  (/opciones antes de /:id)
api.get('/sugerencias/opciones', requireAdmin, sugerenciasApi.opciones);
api.get('/sugerencias', requireAdmin, sugerenciasApi.list);
api.post('/sugerencias', requireAdmin, sugerenciasApi.create);
api.post('/sugerencias/:id/toggle', requireAdmin, sugerenciasApi.toggle);
api.delete('/sugerencias/:id', requireAdmin, sugerenciasApi.remove);

// --- Solicitudes de descanso ---  (/opciones antes de /:id)
api.get('/descansos/opciones', requireAdmin, descansosApi.opciones);
api.get('/descansos', requireAdmin, descansosApi.list);
api.post('/descansos', requireAdmin, descansosApi.create);
api.post('/descansos/:id/estado', requireAdmin, descansosApi.estado);
api.delete('/descansos/:id', requireAdmin, descansosApi.remove);

// --- Incapacidades y ausencias ---  (/opciones y /aplicar antes de /:id)
api.get('/incapacidades/opciones', requireAdmin, incapacidadesApi.opciones);
api.get('/incapacidades', requireAdmin, incapacidadesApi.list);
api.post('/incapacidades/aplicar', requireAdmin, incapacidadesApi.aplicar);
api.post('/incapacidades', requireAdmin, incapacidadesApi.create);
api.delete('/incapacidades/:id', requireAdmin, incapacidadesApi.remove);

// --- Cobertura requerida (rejilla por sede/día) ---
api.get('/cobertura', requireAdmin, coberturaApi.editor);
api.post('/cobertura/copiar', requireAdmin, coberturaApi.copiar);
api.post('/cobertura', requireAdmin, coberturaApi.guardar);

// --- Contingencias operativas ---  (rutas fijas antes de /:id)
api.get('/contingencias/opciones', requireAdmin, contingenciasApi.opciones);
api.get('/contingencias/historial', requireAdmin, contingenciasApi.historial);
api.get('/contingencias', requireAdmin, contingenciasApi.list);
api.post('/contingencias', requireAdmin, contingenciasApi.create);
api.get('/contingencias/:id', requireAdmin, contingenciasApi.detalle);
api.post('/contingencias/:id/aplicar', requireAdmin, contingenciasApi.aplicar);
api.post('/contingencias/:id/sin-reemplazo', requireAdmin, contingenciasApi.sinReemplazo);

// --- Patrones de turnos ---  (/opciones antes de /:id)
api.get('/patrones/opciones', requireAdmin, patronesApi.opciones);
api.get('/patrones', requireAdmin, patronesApi.list);
api.post('/patrones', requireAdmin, patronesApi.create);
api.get('/patrones/:id', requireAdmin, patronesApi.get);
api.put('/patrones/:id', requireAdmin, patronesApi.update);
api.delete('/patrones/:id', requireAdmin, patronesApi.remove);
api.post('/patrones/:id/turnos', requireAdmin, patronesApi.addTurno);
api.delete('/patrones/:id/turnos/:tid', requireAdmin, patronesApi.removeTurno);

// --- Descansos dominicales (reporte mensual) ---
api.get('/dominicales', requireAdmin, dominicalesApi.index);

// --- Ventas históricas (importación: infra de análisis/predicción) ---
api.post('/ventas/analizar', requireAdmin, subirArchivo.single('archivo'), ventasApi.analizar);
api.post('/ventas/importar', requireAdmin, subirArchivo.single('archivo'), ventasApi.importar);
api.get('/ventas/importaciones', requireAdmin, ventasApi.listar);
api.delete('/ventas/importaciones/:id', requireAdmin, ventasApi.eliminar);

// --- Catálogos (CRUD genérico) ---
api.get('/opciones', requireAdmin, opcionesCatalogos);
for (const [nombre, h] of Object.entries(catalogos)) {
  api.get(`/${nombre}`, requireAdmin, h.list);
  api.get(`/${nombre}/:id`, requireAdmin, h.get);
  api.post(`/${nombre}`, requireAdmin, h.create);
  api.put(`/${nombre}/:id`, requireAdmin, h.update);
  api.delete(`/${nombre}/:id`, requireAdmin, h.remove);
}

export default api;
