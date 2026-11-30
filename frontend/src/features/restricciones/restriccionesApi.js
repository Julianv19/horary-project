// =====================================================================
//  restriccionesApi — restricciones por colaborador (sub-recurso)
// =====================================================================
import api from '../../shared/services/apiClient.js';

export const restriccionesApi = {
  list: (uid) => api.get(`/colaboradores/${uid}/restricciones`),
  create: (uid, body) => api.post(`/colaboradores/${uid}/restricciones`, body),
  remove: (uid, rid) => api.del(`/colaboradores/${uid}/restricciones/${rid}`),
  toggle: (uid, rid) => api.post(`/colaboradores/${uid}/restricciones/${rid}/toggle`),
  estado: (uid, rid, estado) => api.post(`/colaboradores/${uid}/restricciones/${rid}/estado`, { estado }),
};

export default restriccionesApi;
