// =====================================================================
//  ContingenciaDetallePage — propuestas de reemplazo para una
//  contingencia. Al aplicar una, actualiza el horario de esa semana.
// =====================================================================
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { contingenciasApi } from './contingenciasApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';

export default function ContingenciaDetallePage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [procesando, setProcesando] = useState(false);

  const cargar = () => {
    setError('');
    contingenciasApi
      .detalle(id)
      .then(setData)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const aplicar = async (reemplazoId) => {
    setError('');
    setAviso('');
    setProcesando(true);
    try {
      await contingenciasApi.aplicar(id, reemplazoId);
      setAviso('Reemplazo confirmado y horario actualizado.');
      cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const marcarSinReemplazo = async () => {
    setError('');
    setAviso('');
    await contingenciasApi.sinReemplazo(id);
    setAviso('Marcada como sin reemplazo.');
    cargar();
  };

  if (!data && !error) return <Spinner />;
  if (!data) return <Alert type="error">{error}</Alert>;

  const { contingencia, afectado, afectados, propuestas, alerta, sinProgramacion, mensaje } = data;

  return (
    <div>
      <div className="page-hero">
        <h1>Reemplazos</h1>
        <p>
          <Link to="/contingencias">← Contingencias</Link>
          {' · '}
          {afectado?.nombre || contingencia.usuario} · {contingencia.fecha}
          {contingencia.motivo ? ` · ${contingencia.motivo}` : ''}
        </p>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {aviso && <Alert type="ok">{aviso}</Alert>}

      <section className="card">
        <div className="card__head">
          <h2>Estado: {contingencia.estado}</h2>
          {contingencia.estado !== 'RESUELTA' && contingencia.estado !== 'SIN_REEMPLAZO' && (
            <Button variant="ghost" onClick={marcarSinReemplazo}>
              Marcar sin reemplazo
            </Button>
          )}
        </div>

        {sinProgramacion && (
          <Alert type="info">
            No hay horario generado para esa semana. Genéralo primero en <Link to="/aforo">Aforo</Link>.
          </Alert>
        )}
        {mensaje && <Alert type="info">{mensaje}</Alert>}

        {afectados.length > 0 && (
          <p className="muted">
            Turno(s) a cubrir: <strong>{afectados.map((t) => `${t.hora_inicio}–${t.hora_fin}`).join(', ')}</strong>
          </p>
        )}
      </section>

      {alerta.length > 0 && (
        <section className="card">
          <div className="valpanel valpanel--warn">
            <h3 className="valpanel__title">⚠️ Franjas sin candidato</h3>
            <ul className="valpanel__list">
              {alerta.map((a, i) => (
                <li key={i}>
                  <strong>{a.franja}</strong> · {a.rol}
                  <div className="valpanel__motivo">{a.motivo}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {propuestas.length > 0 && (
        <section className="card">
          <h2>Candidatos propuestos</h2>
          <div className="grid-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Candidato</th>
                  <th>Rol</th>
                  <th>Turno actual</th>
                  <th>Propuesto</th>
                  <th>Impacto</th>
                  <th>Horas sem.</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {propuestas.map((p, i) => (
                  <tr key={`${p.reemplazo_id}-${i}`}>
                    <td>{p.nombre}</td>
                    <td>{p.rol}</td>
                    <td>{p.turno_actual}</td>
                    <td>{p.turno_propuesto}</td>
                    <td className="muted">{p.impacto}</td>
                    <td>{p.horas}</td>
                    <td className="data-table__actions">
                      <Button
                        onClick={() => aplicar(p.reemplazo_id)}
                        disabled={procesando || contingencia.estado === 'RESUELTA'}
                      >
                        Aplicar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!sinProgramacion && !mensaje && propuestas.length === 0 && alerta.length === 0 && (
        <section className="card">
          <p className="muted">No hay propuestas disponibles.</p>
        </section>
      )}
    </div>
  );
}
