// =====================================================================
//  incapacidadesApi — incapacidades y ausencias
// =====================================================================
import api from '../../shared/services/apiClient.js';

export const incapacidadesApi = {
  list: () => api.get('/incapacidades'),
  opciones: () => api.get('/incapacidades/opciones'),
  create: (body) => api.post('/incapacidades', body),
  remove: (id) => api.del(`/incapacidades/${id}`),
  aplicar: (body) => api.post('/incapacidades/aplicar', body),
};

export default incapacidadesApi;
