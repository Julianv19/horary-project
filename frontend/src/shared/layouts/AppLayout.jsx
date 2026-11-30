import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

// Módulos de administración (solo visibles para el admin).
const ADMIN_ITEMS = [
  { to: '/', label: 'Tablero', end: true },
  { to: '/colaboradores', label: 'Colaboradores' },
  { to: '/aforo', label: 'Aforo' },
  { to: '/cobertura', label: 'Cobertura' },
  { to: '/sugerencias', label: 'Sugerencias' },
  { to: '/descansos', label: 'Descansos' },
  { to: '/incapacidades', label: 'Incapacidades' },
  { to: '/contingencias', label: 'Contingencias' },
  { to: '/patrones', label: 'Patrones' },
  { to: '/dominicales', label: 'Dominicales' },
  { to: '/inducciones', label: 'Inducciones' },
  { to: '/demanda', label: 'Demanda' },
  { to: '/sedes', label: 'Sedes' },
  { to: '/areas', label: 'Áreas' },
  { to: '/roles', label: 'Roles' },
  { to: '/jornadas', label: 'Jornadas' },
];
const MI_HORARIO = { to: '/mi-horario', label: 'Mi horario' };

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const navItems = user?.esAdmin ? [...ADMIN_ITEMS, MI_HORARIO] : [MI_HORARIO];

  return (
    <div className="layout">
      <header className="topbar">
        <NavLink className="brand" to="/">
          <img src="/frisby-logo.jpg" alt="FRISBY" />
          <span>Horarios</span>
        </NavLink>

        <button className="hamburger" aria-label="Abrir menú" onClick={() => setMenuOpen((v) => !v)}>
          ☰
        </button>

        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMenu}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        {menuOpen && <div className="nav-backdrop" onClick={closeMenu} />}

        <div className="userbox">
          {user && (
            <>
              <span className="who">
                {user.nombre}
                {user.esAdmin ? ' (admin)' : ''}
              </span>
              <button className="link" onClick={logout}>
                Salir
              </button>
            </>
          )}
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
