import api from '../../shared/services/apiClient.js';

export const dashboardApi = {
  get: (sedeId) => api.get(sedeId ? `/dashboard?sede=${sedeId}` : '/dashboard'),
};

export default dashboardApi;
