// =====================================================================
//  authService.js — Autenticación y gestión de sesiones
// =====================================================================
import Cuenta from '../models/cuenta.js';

export const authService = {
  async autenticar(username, password) {
    return Cuenta.autenticar(username, password);
  },
};

export default authService;
