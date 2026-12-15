// =====================================================================
//  AforoIndexPage — generar el horario de una semana y listar las
//  programaciones existentes de la sede.
// =====================================================================
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { aforoApi } from './aforoApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';
import EstadoBadge from '../../shared/components/Badge.jsx';
import PreGenerarModal from './PreGenerarModal.jsx';

export default function AforoIndexPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [sedeId, setSedeId] = useState('');
  const [semana, setSemana] = useState('');
  const [rotarDomingos, setRotarDomingos] = useState(false);
  const [periodo, setPeriodo] = useState(7);
  const [error, setError] = useState('');
  const [generando, setGenerando] = useState(false);
  const [mostrarPrevio, setMostrarPrevio] = useState(false);

  const cargar = (sede, sem) => {
    aforoApi
      .index(sede, sem)
      .then((d) => {
        setData(d);
        setSedeId(String(d.sedeId ?? ''));
        setSemana(d.semana ?? '');
      })
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    cargar();
  }, []);

  const onSedeChange = (value) => {
    setSedeId(value);
    cargar(value, semana);
  };

  // El botón "Generar" abre primero la revisión de demanda y descansos.
  const abrirPrevio = (e) => {
    e.preventDefault();
    setError('');
    if (sedeId) setMostrarPrevio(true);
  };

  const generar = async () => {
    setError('');
    setGenerando(true);
    try {
      await aforoApi.generar({ sede_id: Number(sedeId), semana, rotarDomingos, dias: periodo });
      navigate(`/aforo/ver?sede=${sedeId}&semana=${semana}`);
    } catch (err) {
      setError(err.message);
      setGenerando(false);
      setMostrarPrevio(false);
    }
  };

  if (!data && !error) return <Spinner />;

  const sedes = data?.sedes ?? [];
  const programaciones = data?.programaciones ?? [];

  return (
    <div>
      <div className="page-hero">
        <h1>Motor de aforo</h1>
        <p>Genera el horario semanal cubriendo la demanda por área, rol y franja horaria.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <section className="card">
        <h2>Generar semana</h2>
        <form className="form" onSubmit={abrirPrevio}>
          <div className="form__row">
            <label className="field">
              <span>Sede</span>
              <select value={sedeId} onChange={(e) => onSedeChange(e.target.value)}>
                {sedes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Semana (lunes)</span>
              <input type="date" value={semana} onChange={(e) => setSemana(e.target.value)} required />
            </label>

            <label className="field">
              <span>Periodo</span>
              <select value={periodo} onChange={(e) => setPeriodo(Number(e.target.value))}>
                <option value={7}>7 días (1 semana)</option>
                <option value={15}>15 días (quincena · 2 semanas)</option>
              </select>
            </label>
          </div>

          <label className="field field--check">
            <input
              type="checkbox"
              checked={rotarDomingos}
              onChange={(e) => setRotarDomingos(e.target.checked)}
            />
            <span>Rotar el descanso dominical entre colaboradores</span>
          </label>

          <div className="form__actions">
            <Button type="submit" disabled={generando || !sedeId}>
              {generando ? 'Generando…' : 'Generar horario'}
            </Button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Semanas de esta sede</h2>
        {programaciones.length === 0 ? (
          <p className="muted">Aún no hay horarios generados para esta sede.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Semana (lunes)</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {programaciones.map((p) => (
                <tr key={p.id}>
                  <td>{p.semana_inicio}</td>
                  <td>
                    <EstadoBadge estado={p.estado || 'BORRADOR'} />
                  </td>
                  <td className="data-table__actions">
                    <Button
                      variant="ghost"
                      onClick={() => navigate(`/aforo/ver?sede=${sedeId}&semana=${p.semana_inicio}`)}
                    >
                      Ver horario
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {mostrarPrevio && (
        <PreGenerarModal
          sedeId={sedeId}
          semana={semana}
          periodo={periodo}
          generando={generando}
          onCancel={() => setMostrarPrevio(false)}
          onConfirm={generar}
        />
      )}
    </div>
  );
}
