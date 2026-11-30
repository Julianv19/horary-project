// =====================================================================
//  DominicalesPage — control de descansos dominicales por mes.
//  Reporte (solo lectura) colaboradores × domingos: T=trabajó,
//  D=descansó, — = sin programación de esa semana.
// =====================================================================
import { useEffect, useState } from 'react';
import { dominicalesApi } from './dominicalesApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';

export default function DominicalesPage() {
  const [data, setData] = useState(null);
  const [sede, setSede] = useState('');
  const [mes, setMes] = useState('');
  const [error, setError] = useState('');

  const cargar = (s, m) => {
    dominicalesApi
      .get(s, m)
      .then((d) => {
        setData(d);
        setSede(String(d.sedeId ?? ''));
        setMes(d.mesStr ?? '');
      })
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    cargar();
  }, []);

  if (!data && !error) return <Spinner />;
  if (!data) return <Alert type="error">{error}</Alert>;

  const { sedes, reporte } = data;
  const { domingos, colaboradores } = reporte;

  const celdaClase = (v) => (v === 'D' ? 'cell cell--ok' : v === 'T' ? 'cell' : 'cell');
  const celdaTexto = (v) => (v === 'D' ? 'D' : v === 'T' ? 'T' : '—');

  return (
    <div>
      <div className="page-hero">
        <h1>Descansos dominicales</h1>
        <p>Control de rotación del descanso dominical. Se calcula de los horarios generados de cada semana.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <section className="card toolbar">
        <label className="field">
          <span>Sede</span>
          <select value={sede} onChange={(e) => cargar(e.target.value, mes)}>
            {sedes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Mes</span>
          <input type="month" value={mes} onChange={(e) => cargar(sede, e.target.value)} />
        </label>
      </section>

      <section className="card">
        {domingos.length === 0 ? (
          <p className="muted">No hay domingos en el mes seleccionado.</p>
        ) : colaboradores.length === 0 ? (
          <p className="muted">No hay colaboradores activos en esta sede.</p>
        ) : (
          <>
            <div className="grid-scroll">
              <table className="grid grid--dominical">
                <thead>
                  <tr>
                    <th className="grid__rowhead">Colaborador</th>
                    <th>Área</th>
                    <th>Rol</th>
                    {domingos.map((d) => (
                      <th key={d}>{d.slice(8)}</th>
                    ))}
                    <th>Descansos</th>
                  </tr>
                </thead>
                <tbody>
                  {colaboradores.map((c) => (
                    <tr key={c.id}>
                      <th className="grid__rowhead grid__rowhead--colab">{c.nombre}</th>
                      <td>{c.area}</td>
                      <td>{c.rol}</td>
                      {c.celdas.map((v, i) => (
                        <td key={i} className={celdaClase(v)}>
                          {celdaTexto(v)}
                        </td>
                      ))}
                      <td>
                        <strong>{c.descansos}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted">
              <strong>D</strong> = descansó · <strong>T</strong> = trabajó · <strong>—</strong> = sin horario generado esa semana.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
