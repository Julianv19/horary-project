// =====================================================================
//  aforoApi — llamadas a la API del motor de aforo (horario semanal)
// =====================================================================
import api, { API_BASE } from '../../shared/services/apiClient.js';

function qs(params) {
  const pairs = Object.entries(params)
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
  return pairs.length ? `?${pairs.join('&')}` : '';
}

export const aforoApi = {
  index: (sedeId, semana) => api.get(`/aforo${qs({ sede: sedeId, semana })}`),
  reporte: (sedeId, semana) => api.get(`/aforo/reporte${qs({ sede: sedeId, semana })}`),
  generar: (body) => api.post('/aforo/generar', body),
  publicar: (body) => api.post('/aforo/publicar', body),
  crearTurno: (body) => api.post('/aforo/turno', body),
  editarTurno: (id, body) => api.put(`/aforo/turno/${id}`, body),
  eliminarTurno: (id) => api.del(`/aforo/turno/${id}`),
  exportUrl: (sedeId, semana) => `${API_BASE}/aforo/export.csv${qs({ sede: sedeId, semana })}`,
  exportXlsxUrl: (sedeId, semana) => `${API_BASE}/aforo/export.xlsx${qs({ sede: sedeId, semana })}`,
};

export default aforoApi;
