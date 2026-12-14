// =====================================================================
//  ventasApi — importación de histórico de ventas (multipart).
// =====================================================================
import api, { API_BASE } from '../../shared/services/apiClient.js';

async function subir(path, formData) {
  const res = await fetch(API_BASE + path, { method: 'POST', credentials: 'include', body: formData });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Error ${res.status}`), { detalle: data });
  return data;
}

export const ventasApi = {
  analizar: (file) => {
    const f = new FormData();
    f.append('archivo', file);
    return subir('/ventas/analizar', f);
  },
  importar: (file, mapeo, { sedeId, confirmar, forzar } = {}) => {
    const f = new FormData();
    f.append('archivo', file);
    f.append('mapeo', JSON.stringify(mapeo));
    if (sedeId) f.append('sede_id', String(sedeId));
    f.append('confirmar', confirmar ? 'true' : 'false');
    if (forzar) f.append('forzar', 'true');
    return subir('/ventas/importar', f);
  },
  listar: () => api.get('/ventas/importaciones'),
  eliminar: (id) => api.del(`/ventas/importaciones/${id}`),
};

export default ventasApi;
