import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DataTable from './DataTable.jsx';
import Spinner from './Spinner.jsx';
import Alert from './Alert.jsx';
import { makeResourceApi } from '../services/resourceApi.js';

// Lista CRUD genérica guiada por configuración (title, apiPath, columns).
export default function CrudList({ config }) {
  const resApi = makeResourceApi(config.apiPath);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  const load = () => resApi.list().then(setRows).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, [config.apiPath]);

  const onDelete = async (id) => {
    if (!window.confirm('¿Eliminar este registro?')) return;
    try {
      await resApi.remove(id);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <section className="page-hero">
        <h1>{config.title}</h1>
        <Link className="btn" to={`${config.base}/nuevo`}>
          + Nuevo
        </Link>
      </section>

      <Alert type="error">{error}</Alert>

      {!rows ? (
        <Spinner />
      ) : (
        <DataTable
          columns={config.columns}
          rows={rows}
          actions={(r) => (
            <>
              <Link className="link" to={`${config.base}/${r.id}/editar`}>
                Editar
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
