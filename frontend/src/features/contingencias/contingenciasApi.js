// =====================================================================
//  contingenciasApi — contingencias operativas y reemplazos
// =====================================================================
import api from '../../shared/services/apiClient.js';

export const contingenciasApi = {
  list: () => api.get('/contingencias'),
  opciones: () => api.get('/contingencias/opciones'),
  create: (body) => api.post('/contingencias', body),
  detalle: (id) => api.get(`/contingencias/${id}`),
  aplicar: (id, reemplazoId) => api.post(`/contingencias/${id}/aplicar`, { reemplazo_id: reemplazoId }),
  sinReemplazo: (id) => api.post(`/contingencias/${id}/sin-reemplazo`),
  historial: () => api.get('/contingencias/historial'),
};

export default contingenciasApi;
