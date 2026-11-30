import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { colaboradoresApi } from './colaboradoresApi.js';
import DataTable from '../../shared/components/DataTable.jsx';
import { EstadoBadge } from '../../shared/components/Badge.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Alert from '../../shared/components/Alert.jsx';

const COLUMNS = [
  { key: 'nombre', label: 'Nombre' },
  { key: 'area', label: 'Área' },
  { key: 'rol', label: 'Rol' },
  { key: 'jornada_codigo', label: 'Jornada' },
  { key: 'estado', label: 'Estado', render: (r) => <EstadoBadge estado={r.estado} /> },
  { key: 'sede', label: 'Sede' },
];

export default function ColaboradoresPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  const load = () => colaboradoresApi.list().then(setRows).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const onDelete = async (id) => {
    if (!window.confirm('¿Eliminar este colaborador?')) return;
    try {
      await colaboradoresApi.remove(id);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <section className="page-hero">
        <h1>Colaboradores</h1>
        <Link className="btn" to="/colaboradores/nuevo">
          + Nuevo
        </Link>
      </section>

      <Alert type="error">{error}</Alert>

      {!rows ? (
        <Spinner />
      ) : (
        <DataTable
          columns={COLUMNS}
          rows={rows}
          actions={(r) => (
            <>
              <Link className="link" to={`/colaboradores/${r.id}/editar`}>
                Editar
              </Link>
              <Link className="link" to={`/colaboradores/${r.id}/restricciones`}>
                Restricciones
              </Link>
              <button className="link danger" onClick={() => onDelete(r.id)}>
                Eliminar
              </button>
            </>
          )}
        />
      )}
    </>
  );
}
