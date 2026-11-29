import api from '../../shared/services/apiClient.js';

export const colaboradoresApi = {
  list: () => api.get('/colaboradores'),
  get: (id) => api.get(`/colaboradores/${id}`),
  opciones: () => api.get('/colaboradores/opciones'),
  create: (data) => api.post('/colaboradores', data),
  update: (id, data) => api.put(`/colaboradores/${id}`, data),
  remove: (id) => api.del(`/colaboradores/${id}`),
};

export default colaboradoresApi;
