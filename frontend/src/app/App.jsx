import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../shared/layouts/AppLayout.jsx';
import { useAuth } from '../shared/hooks/useAuth.jsx';
import ProtectedRoute from '../shared/components/ProtectedRoute.jsx';
import LoginPage from '../features/auth/LoginPage.jsx';
import DashboardPage from '../features/dashboard/DashboardPage.jsx';
import ColaboradoresPage from '../features/colaboradores/ColaboradoresPage.jsx';
import ColaboradorForm from '../features/colaboradores/ColaboradorForm.jsx';
import AforoIndexPage from '../features/aforo/AforoIndexPage.jsx';
import AforoSemanaPage from '../features/aforo/AforoSemanaPage.jsx';
import SugerenciasPage from '../features/sugerencias/SugerenciasPage.jsx';
import DescansosPage from '../features/descansos/DescansosPage.jsx';
import IncapacidadesPage from '../features/incapacidades/IncapacidadesPage.jsx';
import CoberturaPage from '../features/cobertura/CoberturaPage.jsx';
import ContingenciasPage from '../features/contingencias/ContingenciasPage.jsx';
import ContingenciaDetallePage from '../features/contingencias/ContingenciaDetallePage.jsx';
import HistorialPage from '../features/contingencias/HistorialPage.jsx';
import RestriccionesPage from '../features/restricciones/RestriccionesPage.jsx';
import PatronesPage from '../features/patrones/PatronesPage.jsx';
import PatronEditPage from '../features/patrones/PatronEditPage.jsx';
import MiHorarioPage from '../features/mi-horario/MiHorarioPage.jsx';
import DominicalesPage from '../features/dominicales/DominicalesPage.jsx';
import VentasPage from '../features/ventas/VentasPage.jsx';
import AdminsPage from '../features/admins/AdminsPage.jsx';
import CrudList from '../shared/components/CrudList.jsx';
import CrudForm from '../shared/components/CrudForm.jsx';
import { CATALOGOS } from '../features/catalogos/catalogosConfig.jsx';

// El tablero es solo para administradores; el colaborador va a su horario.
function Home() {
  const { user } = useAuth();
  return user?.esAdmin ? <DashboardPage /> : <Navigate to="/mi-horario" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Home />} />
        <Route path="/mi-horario" element={<MiHorarioPage />} />
        <Route path="/colaboradores" element={<ColaboradoresPage />} />
        <Route path="/colaboradores/nuevo" element={<ColaboradorForm />} />
        <Route path="/colaboradores/:id/editar" element={<ColaboradorForm />} />
        <Route path="/colaboradores/:id/restricciones" element={<RestriccionesPage />} />

        <Route path="/aforo" element={<AforoIndexPage />} />
        <Route path="/aforo/ver" element={<AforoSemanaPage />} />
        <Route path="/sugerencias" element={<SugerenciasPage />} />
        <Route path="/descansos" element={<DescansosPage />} />
        <Route path="/incapacidades" element={<IncapacidadesPage />} />
        <Route path="/cobertura" element={<CoberturaPage />} />
        <Route path="/contingencias" element={<ContingenciasPage />} />
        <Route path="/contingencias/historial" element={<HistorialPage />} />
        <Route path="/contingencias/:id" element={<ContingenciaDetallePage />} />
        <Route path="/patrones" element={<PatronesPage />} />
        <Route path="/patrones/:id/editar" element={<PatronEditPage />} />
        <Route path="/dominicales" element={<DominicalesPage />} />
        <Route path="/ventas" element={<VentasPage />} />
        <Route path="/admins" element={<AdminsPage />} />

        {CATALOGOS.flatMap((cfg) => [
          <Route key={cfg.base} path={cfg.base} element={<CrudList config={cfg} />} />,
          <Route key={`${cfg.base}/nuevo`} path={`${cfg.base}/nuevo`} element={<CrudForm config={cfg} />} />,
          <Route key={`${cfg.base}/editar`} path={`${cfg.base}/:id/editar`} element={<CrudForm config={cfg} />} />,
        ])}
      </Route>
    </Routes>
  );
}
