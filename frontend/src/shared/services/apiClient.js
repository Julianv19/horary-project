// =====================================================================
//  apiClient — cliente HTTP único para hablar con la API (/api)
//  Incluye las cookies de sesión (credentials: 'include').
// =====================================================================
// En desarrollo, '/api' pasa por el proxy de Vite al backend local.
// En producción (Cloudflare Pages), VITE_API_URL apunta al backend en Render.
export const API_BASE = `${import.meta.env.VITE_API_URL || ''}/api`;
const BASE = API_BASE;

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  del: (path) => request(path, { method: 'DELETE' }),
};

export default api;
