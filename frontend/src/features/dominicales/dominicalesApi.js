// =====================================================================
//  dominicalesApi — reporte de descansos dominicales por mes
// =====================================================================
import api from '../../shared/services/apiClient.js';

function qs(params) {
  const pairs = Object.entries(params)
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
  return pairs.length ? `?${pairs.join('&')}` : '';
}

export const dominicalesApi = {
  get: (sede, mes) => api.get(`/dominicales${qs({ sede, mes })}`),
};

export default dominicalesApi;
