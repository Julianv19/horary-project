// =====================================================================
//  patronesApi — patrones de turnos (plantillas del admin)
// =====================================================================
import api from '../../shared/services/apiClient.js';

export const patronesApi = {
  list: () => api.get('/patrones'),
  opciones: () => api.get('/patrones/opciones'),
  get: (id) => api.get(`/patrones/${id}`),
  create: (body) => api.post('/patrones', body),
  update: (id, body) => api.put(`/patrones/${id}`, body),
  remove: (id) => api.del(`/patrones/${id}`),
  addTurno: (id, body) => api.post(`/patrones/${id}/turnos`, body),
  removeTurno: (id, tid) => api.del(`/patrones/${id}/turnos/${tid}`),
};

export default patronesApi;
