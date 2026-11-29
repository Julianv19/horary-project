import api from './apiClient.js';

// Cliente CRUD genérico para un recurso de la API (/<path>).
export const makeResourceApi = (path) => ({
  list: () => api.get(`/${path}`),
  get: (id) => api.get(`/${path}/${id}`),
  create: (data) => api.post(`/${path}`, data),
  update: (id, data) => api.put(`/${path}/${id}`, data),
  remove: (id) => api.del(`/${path}/${id}`),
});

export default makeResourceApi;
