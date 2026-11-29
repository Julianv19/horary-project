import { Routes, Route } from 'react-router-dom';
import AppLayout from '../shared/layouts/AppLayout.jsx';
import ProtectedRoute from '../shared/components/ProtectedRoute.jsx';
import LoginPage from '../features/auth/LoginPage.jsx';
import DashboardPage from '../features/dashboard/DashboardPage.jsx';
import ColaboradoresPage from '../features/colaboradores/ColaboradoresPage.jsx';
import ColaboradorForm from '../features/colaboradores/ColaboradorForm.jsx';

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
        <Route path="/" element={<DashboardPage />} />
        <Route path="/colaboradores" element={<ColaboradoresPage />} />
        <Route path="/colaboradores/nuevo" element={<ColaboradorForm />} />
        <Route path="/colaboradores/:id/editar" element={<ColaboradorForm />} />
      </Route>
    </Routes>
  );
}
