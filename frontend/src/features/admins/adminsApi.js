// API: gestión de administradores (solo el admin general).
import api from '../../shared/services/apiClient.js';

export const adminsApi = {
  list: () => api.get('/admins'),
  create: (d) => api.post('/admins', d),
  update: (id, d) => api.put(`/admins/${id}`, d),
  remove: (id) => api.del(`/admins/${id}`),
};

export default adminsApi;
