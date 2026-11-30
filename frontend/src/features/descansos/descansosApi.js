// =====================================================================
//  descansosApi — solicitudes de descanso
// =====================================================================
import api from '../../shared/services/apiClient.js';

export const descansosApi = {
  list: () => api.get('/descansos'),
  opciones: () => api.get('/descansos/opciones'),
  create: (body) => api.post('/descansos', body),
  estado: (id, estado) => api.post(`/descansos/${id}/estado`, { estado }),
  remove: (id) => api.del(`/descansos/${id}`),
};

export default descansosApi;
