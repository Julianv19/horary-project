// =====================================================================
//  coberturaApi — cobertura requerida por sede y día
// =====================================================================
import api from '../../shared/services/apiClient.js';

function qs(params) {
  const pairs = Object.entries(params)
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
  return pairs.length ? `?${pairs.join('&')}` : '';
}

export const coberturaApi = {
  editor: (sede, dia) => api.get(`/cobertura${qs({ sede, dia })}`),
  guardar: (body) => api.post('/cobertura', body),
  copiar: (body) => api.post('/cobertura/copiar', body),
};

export default coberturaApi;
