// =====================================================================
//  PreGenerarModal — antes de generar el horario, pregunta (y permite
//  responder ahí mismo, sin redirigir) la demanda de alta afluencia y los
//  descansos de la semana. Luego genera.
// =====================================================================
import { useEffect, useMemo, useState } from 'react';
import api from '../../shared/services/apiClient.js';
import { makeResourceApi } from '../../shared/services/resourceApi.js';
import { descansosApi } from '../descansos/descansosApi.js';
import Button from '../../shared/components/Button.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Alert from '../../shared/components/Alert.jsx';

const demandaApi = makeResourceApi('demanda');

function fechasDeSemana(lunes, nDias = 7) {
  if (!lunes) return [];
  const [y, m, d] = lunes.split('-').map(Number);
  const base = Date.UTC(y, m - 1, d);
  return Array.from({ length: nDias }, (_, i) => new Date(base + i * 86400000).toISOString().slice(0, 10));
}

const DEMANDA_VACIA = { dia_semana: '', hora_inicio: '', hora_fin: '', rol_id: '', personas: 2, prioridad: 'ALTA' };

export default function PreGenerarModal({ sedeId, semana, periodo = 7, generando, onCancel, onConfirm }) {
  const nDias = Number(periodo) === 15 ? 14 : 7;
  const [opciones, setOpciones] = useState(null);
  const [demanda, setDemanda] = useState([]);
  const [descansos, setDescansos] = useState([]);
  const [error, setError] = useState('');
  const [dem, setDem] = useState(DEMANDA_VACIA);
  const [des, setDes] = useState({ usuario_id: '', fecha: '' });

  const fechas = useMemo(() => fechasDeSemana(semana, nDias), [semana, nDias]);

  const cargar = async () => {
    const [ops, listaDem, listaDes] = await Promise.all([
      api.get('/opciones'), demandaApi.list(), descansosApi.list(),
    ]);
    setOpciones(ops);
    setDemanda(listaDem.filter((x) => x.sede_id === Number(sedeId)));
    setDescansos(listaDes.filter((x) => x.fecha >= fechas[0] && x.fecha <= fechas[nDias - 1]));
  };

  useEffect(() => {
    cargar().catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sedeId, semana]);

  const addDemanda = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await demandaApi.create({ sede_id: Number(sedeId), ...dem });
      setDem(DEMANDA_VACIA);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const quitarDemanda = async (id) => {
    await demandaApi.remove(id);
    await cargar();
  };

  const addDescanso = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const r = await descansosApi.create({ usuario_id: Number(des.usuario_id), fecha: des.fecha, motivo: 'Solicitud previa al horario' });
      if (r.id) await descansosApi.estado(r.id, 'APROBADA'); // aprobado para que el horario lo respete
      setDes({ usuario_id: '', fecha: '' });
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!opciones) {
    return (
      <div className="dialog-scrim">
        <div className="dialog">{error ? <Alert type="error">{error}</Alert> : <Spinner />}</div>
      </div>
    );
  }

  const { dias = [], roles = [], usuarios = [], prioridades = [] } = opciones;

  return (
    <div className="dialog-scrim" onClick={onCancel} role="presentation">
      <div className="dialog dialog--wide" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3 className="dialog__title">Antes de generar — revisa demanda y descansos</h3>
        {nDias === 14 && (
          <Alert type="info">Quincena: se generarán 2 semanas (14 días), cada una con las horas de su jornada.</Alert>
        )}
        {error && <Alert type="error">{error}</Alert>}

        <section className="pre-sec">
          <h4>📈 Días de alta afluencia</h4>
          <p className="muted">Día, franja (de qué hora a qué hora), zona con más flujo y cuántas personas reforzar.</p>
          {demanda.length > 0 && (
            <ul className="pre-list">
              {demanda.map((x) => (
                <li key={x.id}>
                  <span><strong>{x.dia}</strong> {x.franja} · {x.rol} · {x.personas} pers · {x.prioridad}</span>
                  <button className="link danger" onClick={() => quitarDemanda(x.id)}>Quitar</button>
                </li>
              ))}
            </ul>
          )}
          <form className="pre-form" onSubmit={addDemanda}>
            <select value={dem.dia_semana} onChange={(e) => setDem({ ...dem, dia_semana: e.target.value })} required>
              <option value="">Día</option>
              {dias.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
            </select>
            <input type="time" value={dem.hora_inicio} onChange={(e) => setDem({ ...dem, hora_inicio: e.target.value })} required aria-label="Desde" />
            <input type="time" value={dem.hora_fin} onChange={(e) => setDem({ ...dem, hora_fin: e.target.value })} required aria-label="Hasta" />
            <select value={dem.rol_id} onChange={(e) => setDem({ ...dem, rol_id: e.target.value })}>
              <option value="">Zona/rol (cualquiera)</option>
              {roles.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
            </select>
            <input type="number" min="1" value={dem.personas} onChange={(e) => setDem({ ...dem, personas: e.target.value })} aria-label="Personas" style={{ width: '4rem' }} />
            <select value={dem.prioridad} onChange={(e) => setDem({ ...dem, prioridad: e.target.value })} aria-label="Prioridad">
              {prioridades.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
            <Button type="submit" variant="ghost">Añadir</Button>
          </form>
        </section>

        <section className="pre-sec">
          <h4>🛌 Descansos de esta semana</h4>
          <p className="muted">Quién descansa y cuándo. Se aprueban aquí y el horario los respeta.</p>
          {descansos.length > 0 && (
            <ul className="pre-list">
              {descansos.map((x) => (
                <li key={x.id}>
                  <span>
                    <strong>{x.usuario}</strong> · {x.fecha}{' '}
                    <span className={`pill ${x.estado === 'APROBADA' ? 'yes' : x.estado === 'RECHAZADA' ? 'rech' : 'pend'}`}>{x.estado}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <form className="pre-form" onSubmit={addDescanso}>
            <select value={des.usuario_id} onChange={(e) => setDes({ ...des, usuario_id: e.target.value })} required>
              <option value="">Colaborador</option>
              {usuarios.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
            </select>
            <input type="date" min={fechas[0]} max={fechas[nDias - 1]} value={des.fecha} onChange={(e) => setDes({ ...des, fecha: e.target.value })} required />
            <Button type="submit" variant="ghost">Añadir descanso</Button>
          </form>
        </section>

        <p className="muted">Generar reemplaza el horario existente de {nDias === 14 ? 'las dos semanas' : 'la semana'} y descarta los ajustes manuales que tenga.</p>
        <div className="dialog__actions">
          <button className="btn btn--ghost" onClick={onCancel}>Cancelar</button>
          <button className="btn" onClick={onConfirm} disabled={generando}>
            {generando ? 'Generando…' : 'Generar horario'}
          </button>
        </div>
      </div>
    </div>
  );
}
