// =====================================================================
//  miHorarioApi — horario personal del colaborador
// =====================================================================
import api from '../../shared/services/apiClient.js';

export const miHorarioApi = {
  get: (semana) => api.get(`/mi-horario${semana ? `?semana=${encodeURIComponent(semana)}` : ''}`),
};

export default miHorarioApi;
