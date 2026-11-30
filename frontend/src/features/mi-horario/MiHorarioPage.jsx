// =====================================================================
//  MiHorarioPage — el colaborador consulta su horario de la semana.
//  Solo muestra semanas publicadas por el administrador.
// =====================================================================
import { useEffect, useState } from 'react';
import { miHorarioApi } from './miHorarioApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';

// Desplaza una fecha YYYY-MM-DD en días (en UTC para evitar saltos de zona).
function desplazar(ymd, dias) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + dias);
  return dt.toISOString().slice(0, 10);
}

export default function MiHorarioPage() {
  const [data, setData] = useState(null);
  const [semana, setSemana] = useState(null);
  const [error, setError] = useState('');

  const cargar = (sem) => {
    miHorarioApi
      .get(sem)
      .then((d) => {
        setData(d);
        setSemana(d.semana);
      })
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    cargar();
  }, []);

  if (!data && !error) return <Spinner />;
  if (!data) return <Alert type="error">{error}</Alert>;

  const { usuario, dias, publicado, horasSemana } = data;

  return (
    <div>
      <div className="page-hero">
        <h1>Mi horario</h1>
        <p>{usuario ? usuario.nombre : 'Cuenta sin colaborador asociado'}</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <section className="card toolbar">
        <Button variant="ghost" onClick={() => cargar(desplazar(semana, -7))}>
          ← Semana anterior
        </Button>
        <label className="field">
          <span>Semana (lunes)</span>
          <input type="date" value={semana || ''} onChange={(e) => cargar(e.target.value)} />
        </label>
        <Button variant="ghost" onClick={() => cargar(desplazar(semana, 7))}>
          Semana siguiente →
        </Button>
        <div className="toolbar__spacer" />
        {publicado && <span className="pill yes">Total: {horasSemana} h</span>}
      </section>

      {!usuario ? (
        <Alert type="info">Tu cuenta no está asociada a un colaborador, así que no tiene horario.</Alert>
      ) : !publicado ? (
        <Alert type="info">El horario de esta semana aún no está publicado.</Alert>
      ) : (
        <div className="mihorario-grid">
          {dias.map((d) => (
            <div key={d.fecha} className={`mihorario-dia ${d.turnos.length === 0 ? 'is-descanso' : ''}`}>
              <h4>
                {d.nombre} <span className="muted">{d.fecha}</span>
              </h4>
              {d.turnos.length === 0 ? (
                <p className="muted">Descanso</p>
              ) : (
                <>
                  <ul className="mihorario-turnos">
                    {d.turnos.map((t) => (
                      <li key={t.id}>
                        {t.hora_inicio}–{t.hora_fin}
                      </li>
                    ))}
                  </ul>
                  <div className="mihorario-horas">{d.horas} h</div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
