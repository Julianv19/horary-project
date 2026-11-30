import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { colaboradoresApi } from './colaboradoresApi.js';
import DataTable from '../../shared/components/DataTable.jsx';
import { EstadoBadge } from '../../shared/components/Badge.jsx';
import Spinner from '../../shared/components/Spinner.jsx';
import Alert from '../../shared/components/Alert.jsx';
import ConfirmDialog from '../../shared/components/ConfirmDialog.jsx';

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
  const [pendingDelete, setPendingDelete] = useState(null);

  const load = () => colaboradoresApi.list().then(setRows).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const confirmDelete = async () => {
    const id = pendingDelete;
    setPendingDelete(null);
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
              <button className="link danger" onClick={() => setPendingDelete(r.id)}>
                Eliminar
              </button>
            </>
          )}
        />
      )}

      <ConfirmDialog
        open={pendingDelete != null}
        message="¿Eliminar este colaborador? Esta acción no se puede deshacer."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
