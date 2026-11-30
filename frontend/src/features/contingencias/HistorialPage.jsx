// =====================================================================
//  HistorialPage — registro de cambios aplicados por contingencias.
// =====================================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { contingenciasApi } from './contingenciasApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';

export default function HistorialPage() {
  const [cambios, setCambios] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    contingenciasApi.historial().then(setCambios).catch((e) => setError(e.message));
  }, []);

  if (!cambios && !error) return <Spinner />;
  if (!cambios) return <Alert type="error">{error}</Alert>;

  return (
    <div>
      <div className="page-hero">
        <h1>Historial de modificaciones</h1>
        <p>
          <Link to="/contingencias">← Contingencias</Link> · Cambios aplicados al horario por reemplazos.
        </p>
      </div>

      <section className="card">
        {cambios.length === 0 ? (
          <p className="muted">Aún no hay cambios registrados.</p>
        ) : (
          <div className="grid-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fecha/hora</th>
                  <th>Afectado</th>
                  <th>Reemplazo</th>
                  <th>Turno anterior</th>
                  <th>Turno nuevo</th>
                  <th>Motivo</th>
                  <th>Responsable</th>
                </tr>
              </thead>
              <tbody>
                {cambios.map((h) => (
                  <tr key={h.id}>
                    <td>{h.fecha_hora}</td>
                    <td>{h.afectado || '—'}</td>
                    <td>{h.reemplazo || '—'}</td>
                    <td>{h.turno_anterior || '—'}</td>
                    <td>{h.turno_nuevo || '—'}</td>
                    <td>{h.motivo || '—'}</td>
                    <td>{h.responsable || '—'}</td>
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
