import { useEffect, useState } from 'react';
import { dashboardApi } from './dashboardApi.js';
import StatCard from '../../shared/components/StatCard.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Alert from '../../shared/components/Alert.jsx';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [sedeId, setSedeId] = useState(null);

  useEffect(() => {
    let activo = true;
    dashboardApi
      .get(sedeId)
      .then((d) => {
        if (!activo) return;
        setData(d);
        if (sedeId === null) setSedeId(d.sedeId);
      })
      .catch((e) => activo && setError(e.message));
    return () => {
      activo = false;
    };
  }, [sedeId]);

  if (error) return <Alert type="error">{error}</Alert>;
  if (!data) return <Spinner />;

  return (
    <>
      <section className="page-hero">
        <h1>Tablero de horarios</h1>
        <label className="hero-select">
          Sede:{' '}
          <select value={sedeId ?? ''} onChange={(e) => setSedeId(Number(e.target.value))}>
            {data.sedes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="cards">
        {data.indicadores.map((indicador) => (
          <StatCard
            key={indicador.label}
            valor={indicador.valor}
            label={indicador.label}
            variant={indicador.cls}
          />
        ))}
      </section>

      <h2>Colaboradores por área y rol</h2>
      {data.grupos.map((grupo) => (
        <div className="area-block" key={grupo.area}>
          <h3 className="area-title">{grupo.area}</h3>
          {grupo.roles.map((rol) => (
            <div className="rol-row" key={rol.rol}>
              <span className="rol-chip" style={{ background: rol.color }}>
                {rol.rol}
              </span>
              <span className="rol-count">{rol.personas.length}</span>
              <ul className="personas">
                {rol.personas.map((persona) => (
                  <li key={persona.id}>
                    {persona.nombre} <span className="jornada-tag">{persona.jornada_codigo}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
