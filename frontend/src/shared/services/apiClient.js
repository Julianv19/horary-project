// =====================================================================
//  apiClient — cliente HTTP único para hablar con la API (/api)
//  Incluye las cookies de sesión (credentials: 'include').
// =====================================================================
// Siempre mismo origen (/api): en dev lo resuelve el proxy de Vite; en producción,
// la Function de Cloudflare (functions/api) reenvía a Render. Así la cookie de sesión
// es de primera parte y navegadores como Safari/Brave no la bloquean.
export const API_BASE = '/api';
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
