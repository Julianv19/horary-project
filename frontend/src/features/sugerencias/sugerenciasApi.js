// =====================================================================
//  sugerenciasApi — sugerencias y solicitudes previas a la generación
// =====================================================================
import api from '../../shared/services/apiClient.js';

export const sugerenciasApi = {
  list: () => api.get('/sugerencias'),
  opciones: () => api.get('/sugerencias/opciones'),
  create: (body) => api.post('/sugerencias', body),
  toggle: (id) => api.post(`/sugerencias/${id}/toggle`),
  remove: (id) => api.del(`/sugerencias/${id}`),
};

export default sugerenciasApi;
