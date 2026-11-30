// =====================================================================
//  miHorarioApiController — horario personal del colaborador (SPA)
// =====================================================================
import miHorarioService from '../../services/miHorarioService.js';

export async function index(req, res) {
  const data = await miHorarioService.obtenerHorarioColaborador(req.cuenta, req.query.semana);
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
