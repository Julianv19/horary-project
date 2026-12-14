// =====================================================================
//  VentasPage — Importar histórico de ventas (infra FASE 5).
//  Flujo: elegir archivo → Analizar (detecta columnas) → mapear →
//  Revisar (valida y muestra errores) → Importar (guarda).
//  Las predicciones se activan más adelante, con datos cargados.
// =====================================================================
import { useEffect, useState } from 'react';
import { ventasApi } from './ventasApi.js';
import api from '../../shared/services/apiClient.js';
import Button from '../../shared/components/Button.jsx';
import Alert from '../../shared/components/Alert.jsx';
import { useAuth } from '../../shared/hooks/useAuth.jsx';

const ETIQUETA = {
  fecha: 'Fecha *', hora: 'Hora', valor: 'Valor ($)', pedidos: 'N.º pedidos',
  producto: 'Producto', categoria: 'Categoría', canal: 'Canal', pedido_ref: 'ID pedido',
};

export default function VentasPage() {
  const { user } = useAuth();
  const esGeneral = !!user?.esGeneral;
  const [file, setFile] = useState(null);
  const [analisis, setAnalisis] = useState(null);
  const [mapeo, setMapeo] = useState({});
  const [sedeId, setSedeId] = useState('');
  const [sedes, setSedes] = useState([]);
  const [preview, setPreview] = useState(null);
  const [forzar, setForzar] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [historial, setHistorial] = useState({ importaciones: [], resumen: null });

  const cargarHistorial = () => ventasApi.listar().then(setHistorial).catch(() => {});
  useEffect(() => {
    cargarHistorial();
    // Solo el admin general elige sede; el de sede importa siempre a la suya.
    if (esGeneral) api.get('/sedes').then((s) => setSedes(Array.isArray(s) ? s : s.rows || [])).catch(() => {});
  }, [esGeneral]);

  const resetDesde = (nivel) => {
    if (nivel <= 1) { setAnalisis(null); setMapeo({}); }
    setPreview(null); setResultado(null); setError('');
  };

  const analizar = async () => {
    if (!file) return setError('Elige un archivo .xlsx o .csv primero.');
    setCargando(true); resetDesde(1);
    try {
      const a = await ventasApi.analizar(file);
      setAnalisis(a);
      setMapeo(a.mapeoSugerido || {});
    } catch (e) { setError(e.message); }
    finally { setCargando(false); }
  };

  const revisar = async () => {
    setCargando(true); setError(''); setResultado(null);
    try {
      setPreview(await ventasApi.importar(file, mapeo, { sedeId, confirmar: false }));
    } catch (e) { setError(e.message); }
    finally { setCargando(false); }
  };

  const importar = async () => {
    setCargando(true); setError('');
    try {
      const r = await ventasApi.importar(file, mapeo, { sedeId, confirmar: true, forzar });
      setResultado(r);
      setPreview(null);
      cargarHistorial();
    } catch (e) { setError(e.detalle?.error || e.message); }
    finally { setCargando(false); }
  };

  const borrar = async (id) => {
    await ventasApi.eliminar(id);
    cargarHistorial();
  };

  const puedeImportar = preview && (preview.nErrores === 0 || forzar) && preview.validas > 0;

  return (
    <div>
      <div className="page-hero">
        <h1>Ventas · histórico</h1>
        <p>Importa ventas para el análisis de demanda. Las predicciones se activan cuando haya datos cargados.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <section className="card">
        <h2>Importar archivo</h2>
        <p className="muted small">Formatos aceptados: Excel (.xlsx) o CSV. La primera fila debe ser los nombres de columna.</p>
        <div className="toolbar">
          <label className="field">
            <span>Archivo</span>
            <input type="file" accept=".xlsx,.csv" onChange={(e) => { setFile(e.target.files[0] || null); resetDesde(1); }} />
          </label>
          {esGeneral && (
            <label className="field">
              <span>Sede (opcional)</span>
              <select value={sedeId} onChange={(e) => setSedeId(e.target.value)}>
                <option value="">(todas)</option>
                {sedes.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            </label>
          )}
          <div className="toolbar__spacer" />
          <Button onClick={analizar} disabled={cargando || !file}>Analizar</Button>
        </div>
      </section>

      {analisis && (
        <section className="card">
          <h2>Mapear columnas</h2>
          <p className="muted small">
            Detectadas {analisis.headers.length} columnas y {analisis.totalFilas} filas en <strong>{analisis.archivo}</strong>.
            Asocia cada campo del sistema a una columna del archivo (la fecha es obligatoria).
          </p>
          <div className="patron-dias">
            {analisis.campos.map((campo) => (
              <label className="field" key={campo}>
                <span>{ETIQUETA[campo] || campo}</span>
                <select value={mapeo[campo] || ''} onChange={(e) => { setMapeo({ ...mapeo, [campo]: e.target.value || null }); setPreview(null); }}>
                  <option value="">(ninguna)</option>
                  {analisis.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </label>
            ))}
          </div>

          {analisis.muestra?.length > 0 && (
            <div className="scroll-x" style={{ marginTop: '0.75rem' }}>
              <table className="data-table">
                <thead><tr>{analisis.headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {analisis.muestra.map((row, i) => (
                    <tr key={i}>{analisis.headers.map((h) => <td key={h}>{String(row[h] ?? '')}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="form-actions">
            <Button variant="ghost" onClick={revisar} disabled={cargando || !mapeo.fecha}>Revisar datos</Button>
          </div>
          {!mapeo.fecha && <p className="muted small">Mapea la columna de <strong>fecha</strong> para poder revisar.</p>}
        </section>
      )}

      {preview && (
        <section className="card">
          <h2>Revisión</h2>
          <div className="cards">
            <div className="stat-card"><span className="stat-card__value">{preview.total}</span><span className="stat-card__label">Filas</span></div>
            <div className="stat-card est-disp"><span className="stat-card__value">{preview.validas}</span><span className="stat-card__label">Válidas</span></div>
            <div className="stat-card est-inc"><span className="stat-card__value">{preview.nErrores}</span><span className="stat-card__label">Errores</span></div>
            <div className="stat-card est-ind"><span className="stat-card__value">{preview.nAvisos}</span><span className="stat-card__label">Avisos</span></div>
          </div>

          {preview.errores?.length > 0 && (
            <div className="valpanel valpanel--error">
              <h4 className="valpanel__title">Errores (se descartan al importar)</h4>
              <ul className="valpanel__list">
                {preview.errores.slice(0, 20).map((e, i) => (
                  <li key={i}><span className="valpanel__turno">Fila {e.fila} · {e.campo}</span> — {e.motivo}</li>
                ))}
                {preview.nErrores > 20 && <li className="muted">… y {preview.nErrores - 20} más.</li>}
              </ul>
            </div>
          )}
          {preview.avisos?.length > 0 && (
            <div className="valpanel valpanel--warn">
              <h4 className="valpanel__title">Avisos</h4>
              <ul className="valpanel__list">
                {preview.avisos.slice(0, 10).map((a, i) => (
                  <li key={i}><span className="valpanel__turno">Fila {a.fila} · {a.campo}</span> — {a.motivo}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="form-actions" style={{ alignItems: 'center' }}>
            {preview.nErrores > 0 && (
              <label className="check" style={{ margin: 0 }}>
                <input type="checkbox" checked={forzar} onChange={(e) => setForzar(e.target.checked)} />
                Importar de todas formas (solo las {preview.validas} válidas)
              </label>
            )}
            <div className="toolbar__spacer" />
            <Button onClick={importar} disabled={cargando || !puedeImportar}>
              Importar {preview.validas} fila(s)
            </Button>
          </div>
        </section>
      )}

      {resultado && (
        <Alert type="ok">
          Importadas {resultado.insertadas} fila(s).
          {resultado.descartadas > 0 && ` Se descartaron ${resultado.descartadas} con errores.`}
          {resultado.avisos > 0 && ` ${resultado.avisos} aviso(s).`}
        </Alert>
      )}

      <section className="card">
        <h2>Importaciones</h2>
        {historial.resumen?.filas > 0 ? (
          <p className="muted">
            {historial.resumen.filas} ventas en total · del {historial.resumen.desde} al {historial.resumen.hasta}.
          </p>
        ) : (
          <p className="muted">Aún no hay ventas cargadas.</p>
        )}
        {historial.importaciones.length > 0 && (
          <div className="scroll-x">
            <table className="data-table">
              <thead><tr><th>Fecha</th><th>Archivo</th><th>Sede</th><th>Filas</th><th /></tr></thead>
              <tbody>
                {historial.importaciones.map((im) => (
                  <tr key={im.id}>
                    <td>{String(im.creado_en).slice(0, 16).replace('T', ' ')}</td>
                    <td>{im.archivo || '—'}</td>
                    <td>{im.sede_nombre || '(todas)'}</td>
                    <td>{im.filas}</td>
                    <td className="row-actions">
                      <button className="link danger" onClick={() => borrar(im.id)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
