// =====================================================================
//  authApiController — Endpoints JSON de autenticación para el SPA
// =====================================================================
import { authService } from '../../services/authService.js';

const toPublic = (cuenta) => ({
  id: cuenta.id,
  username: cuenta.username,
  nombre: cuenta.nombre,
  esAdmin: !!cuenta.es_admin,
  usuarioId: cuenta.usuario_id ?? null,
  sedeId: cuenta.sede_id ?? null,          // NULL = admin general (ve todo)
  esGeneral: !!cuenta.es_admin && !cuenta.sede_id,
});

export async function login(req, res) {
  const { username, password } = req.body;
  const cuenta = await authService.autenticar(username, password);
  if (!cuenta) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
  }
  req.session.cuentaId = cuenta.id;
  return res.json(toPublic(cuenta));
}

export function me(req, res) {
  if (!req.cuenta) return res.status(401).json({ error: 'No autenticado.' });
  return res.json(toPublic(req.cuenta));
}

export function logout(req, res) {
  req.session.destroy(() => res.json({ ok: true }));
}

export default { login, me, logout };
