// =====================================================================
//  coberturaController.js — Controlador de cobertura requerida
// =====================================================================
import coberturaService from '../services/coberturaService.js';

export function editor(req, res) {
  const data = coberturaService.obtenerDatosEditor(req.query.sede, req.query.dia);
  res.render('cobertura/editor', {
    titulo: 'Cobertura requerida',
    ...data,
    flash: { ok: req.query.ok || null, err: req.query.err || null },
  });
}

export function guardar(req, res) {
  const sedeId = Number(req.body.sede_id);
  const dia = Number(req.body.dia);
  coberturaService.guardarMatriz(sedeId, dia, req.body);
  res.redirect(`/cobertura?sede=${sedeId}&dia=${dia}&ok=${encodeURIComponent('Cobertura guardada.')}`);
}

export default { editor, guardar };
