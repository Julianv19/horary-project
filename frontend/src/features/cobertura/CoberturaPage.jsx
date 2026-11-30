// =====================================================================
//  CoberturaPage — editor de cobertura requerida (personas por rol y
//  hora) de una sede en un día. Alimenta directamente al motor de aforo.
// =====================================================================
import { useEffect, useState } from 'react';
import { coberturaApi } from './coberturaApi.js';
import Alert from '../../shared/components/Alert.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Button from '../../shared/components/Button.jsx';

const DIAS_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const clave = (rolId, hora) => `${rolId}_${hora}`;

export default function CoberturaPage() {
  const [data, setData] = useState(null);
  const [sede, setSede] = useState('');
  const [dia, setDia] = useState(0);
  const [celdas, setCeldas] = useState({});
  const [destinos, setDestinos] = useState([]);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargar = (s, d) => {
    coberturaApi
      .editor(s, d)
      .then((res) => {
        setData(res);
        setSede(String(res.sedeId ?? ''));
        setDia(res.dia ?? 0);
        const inicial = {};
        for (const r of res.roles) {
          for (const h of res.horas) {
            inicial[clave(r.id, h)] = res.matriz[r.id]?.[h] ?? '';
          }
        }
        setCeldas(inicial);
      })
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cambiarSede = (s) => {
    setSede(s);
    cargar(s, dia);
  };
  const cambiarDia = (d) => {
    setDia(d);
    cargar(sede, d);
  };

  const setCelda = (rolId, hora, valor) => {
    const v = valor === '' ? '' : Math.max(0, Number(valor) || 0);
    setCeldas((c) => ({ ...c, [clave(rolId, hora)]: v }));
  };

  const guardar = async () => {
    setError('');
    setAviso('');
    setGuardando(true);
    try {
      await coberturaApi.guardar({ sede_id: Number(sede), dia, celdas });
      setAviso('Cobertura guardada.');
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const toggleDestino = (d) =>
    setDestinos((arr) => (arr.includes(d) ? arr.filter((x) => x !== d) : [...arr, d]));

  const copiar = async () => {
    setError('');
    setAviso('');
    try {
      const r = await coberturaApi.copiar({ sede_id: Number(sede), dia_origen: dia, dias_destino: destinos });
      setDestinos([]);
      setAviso(`Cobertura copiada a ${r.copiados} día(s).`);
    } catch (err) {
      setError(err.message);
    }
  };

  if (!data && !error) return <Spinner />;
  if (!data) return <Alert type="error">{error}</Alert>;

  const { sedes, dias, roles, horas } = data;

  return (
    <div>
      <div className="page-hero">
        <h1>Cobertura requerida</h1>
        <p>Personas necesarias por rol y hora. Es la demanda base que el motor de aforo intenta cubrir.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {aviso && <Alert type="ok">{aviso}</Alert>}

      <section className="card toolbar">
        <label className="field">
          <span>Sede</span>
          <select value={sede} onChange={(e) => cambiarSede(e.target.value)}>
            {sedes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="card">
        <div className="day-tabs">
          {dias.map((nombre, d) => (
            <button key={d} className={`day-tab ${d === dia ? 'is-active' : ''}`} onClick={() => cambiarDia(d)}>
              {DIAS_CORTOS[d]}
            </button>
          ))}
        </div>

        {horas.length === 0 ? (
          <p className="muted">La sede no abre este día (sin horario definido).</p>
        ) : (
          <div className="grid-scroll">
            <table className="grid grid--cobertura">
              <thead>
                <tr>
                  <th className="grid__rowhead">Rol</th>
                  {horas.map((h) => (
                    <th key={h}>{h}h</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {roles.map((r) => (
                  <tr key={r.id}>
                    <th className="grid__rowhead grid__rowhead--colab">
                      <span className="swatch" style={{ background: r.color || '#ccc' }} /> {r.nombre}
                      <span className="muted"> · {r.area}</span>
                    </th>
                    {horas.map((h) => (
                      <td key={h}>
                        <input
                          className="cob-input"
                          type="number"
                          min="0"
                          value={celdas[clave(r.id, h)] ?? ''}
                          onChange={(e) => setCelda(r.id, h, e.target.value)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {horas.length > 0 && (
          <div className="form__actions">
            <Button onClick={guardar} disabled={guardando}>
              {guardando ? 'Guardando…' : 'Guardar cobertura'}
            </Button>
          </div>
        )}
      </section>

      {horas.length > 0 && (
        <section className="card">
          <h2>Copiar este día a otros</h2>
          <div className="day-tabs">
            {dias.map((nombre, d) =>
              d === dia ? null : (
                <label key={d} className={`day-tab ${destinos.includes(d) ? 'is-active' : ''}`}>
                  <input
                    type="checkbox"
                    checked={destinos.includes(d)}
                    onChange={() => toggleDestino(d)}
                    style={{ marginRight: 6 }}
                  />
                  {DIAS_CORTOS[d]}
                </label>
              )
            )}
          </div>
          <div className="form__actions">
            <Button variant="ghost" onClick={copiar} disabled={destinos.length === 0}>
              Copiar a los días seleccionados
            </Button>
          </div>
          <p className="muted">Reemplaza la cobertura de los días destino con la de {dias[dia]}.</p>
        </section>
      )}
    </div>
  );
}
