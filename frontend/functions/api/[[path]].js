// Cloudflare Pages Function: reenvía /api/* al backend en Render.
// Para el navegador todo es el mismo origen (pages.dev), así la cookie de sesión
// es de primera parte y no la bloquean Safari/Brave/Chrome (cookies de terceros).
export async function onRequest(context) {
  const { request, env } = context;
  const backend = env.BACKEND_URL || 'https://horary-project.onrender.com';
  const url = new URL(request.url);
  return fetch(new Request(backend + url.pathname + url.search, request));
}
