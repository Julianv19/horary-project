// =====================================================================
//  miHorarioApiController — horario personal del colaborador (SPA)
//  Disponible para cualquier cuenta autenticada; muestra solo la semana
//  publicada del propio colaborador.
// =====================================================================
import miHorarioService from '../../services/miHorarioService.js';

export function index(req, res) {
  const data = miHorarioService.obtenerHorarioColaborador(req.cuenta, req.query.semana);
  res.json({
    usuario: data.usuario ? { id: data.usuario.id, nombre: data.usuario.nombre } : null,
    semana: data.semana,
    fechas: data.fechas,
    dias: data.dias,
    publicado: data.publicado,
    horasSemana: data.horasSemana,
  });
}

export default { index };
