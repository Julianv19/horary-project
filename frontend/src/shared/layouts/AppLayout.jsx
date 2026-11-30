import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

// Los módulos se irán añadiendo aquí conforme se migren del EJS al SPA.
const NAV_ITEMS = [
  { to: '/', label: 'Tablero', end: true },
  { to: '/colaboradores', label: 'Colaboradores' },
  { to: '/aforo', label: 'Aforo' },
  { to: '/cobertura', label: 'Cobertura' },
  { to: '/sugerencias', label: 'Sugerencias' },
  { to: '/descansos', label: 'Descansos' },
  { to: '/incapacidades', label: 'Incapacidades' },
  { to: '/contingencias', label: 'Contingencias' },
  { to: '/patrones', label: 'Patrones' },
  { to: '/inducciones', label: 'Inducciones' },
  { to: '/demanda', label: 'Demanda' },
  { to: '/sedes', label: 'Sedes' },
  { to: '/areas', label: 'Áreas' },
  { to: '/roles', label: 'Roles' },
  { to: '/jornadas', label: 'Jornadas' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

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
          {NAV_ITEMS.map((item) => (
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
