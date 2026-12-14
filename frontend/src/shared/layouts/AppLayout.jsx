import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

// Navegación agrupada en sub-selectores colapsables (estilo Material 3).
const NAV_ADMIN = [
  {
    label: 'Principal',
    items: [
      { to: '/', label: 'Tablero', icon: 'dashboard', end: true },
      { to: '/mi-horario', label: 'Mi horario', icon: 'calendar_month' },
    ],
  },
  {
    label: 'Programación',
    items: [
      { to: '/aforo', label: 'Aforo', icon: 'event_available' },
      { to: '/cobertura', label: 'Cobertura', icon: 'grid_on' },
      { to: '/demanda', label: 'Demanda', icon: 'trending_up' },
      { to: '/ventas', label: 'Ventas', icon: 'receipt_long' },
      { to: '/patrones', label: 'Patrones', icon: 'calendar_view_week', general: true },
      { to: '/dominicales', label: 'Dominicales', icon: 'weekend' },
    ],
  },
  {
    label: 'Personal',
    items: [
      { to: '/colaboradores', label: 'Colaboradores', icon: 'group' },
      { to: '/inducciones', label: 'Inducciones', icon: 'school', general: true },
      { to: '/descansos', label: 'Descansos', icon: 'hotel' },
      { to: '/incapacidades', label: 'Incapacidades', icon: 'healing' },
      { to: '/sugerencias', label: 'Sugerencias', icon: 'lightbulb' },
      { to: '/contingencias', label: 'Contingencias', icon: 'emergency' },
    ],
  },
  {
    // Grupo solo para el admin general: catálogos globales y gestión de admins.
    label: 'Catálogos',
    general: true,
    items: [
      { to: '/admins', label: 'Administradores', icon: 'admin_panel_settings' },
      { to: '/sedes', label: 'Sedes', icon: 'store' },
      { to: '/areas', label: 'Áreas', icon: 'category' },
      { to: '/roles', label: 'Roles', icon: 'badge' },
      { to: '/jornadas', label: 'Jornadas', icon: 'schedule' },
    ],
  },
];

// Para un admin de sede, oculta los grupos/ítems marcados como `general`.
function navParaRol(esGeneral) {
  if (esGeneral) return NAV_ADMIN;
  return NAV_ADMIN
    .filter((g) => !g.general)
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.general) }))
    .filter((g) => g.items.length);
}

const NAV_COLABORADOR = [
  {
    label: 'Principal',
    items: [{ to: '/mi-horario', label: 'Mi horario', icon: 'calendar_month' }],
  },
];

function Icon({ name }) {
  return <span className="material-symbols-outlined" aria-hidden="true">{name}</span>;
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const groups = user?.esAdmin ? navParaRol(user?.esGeneral) : NAV_COLABORADOR;
  const [collapsed, setCollapsed] = useState({});

  const closeDrawer = () => setDrawerOpen(false);
  const toggleGroup = (label) => setCollapsed((c) => ({ ...c, [label]: !c[label] }));

  return (
    <div className={`app-shell ${drawerOpen ? 'drawer-open' : ''}`}>
      {/* Barra superior (visible en móvil) */}
      <header className="app-topbar">
        <button className="icon-btn" aria-label="Abrir menú" onClick={() => setDrawerOpen(true)}>
          <span className="material-symbols-outlined">menu</span>
        </button>
        <span className="app-topbar__title">Turnia · Horarios</span>
        {user && (
          <button className="icon-btn" aria-label="Salir" onClick={logout}>
            <span className="material-symbols-outlined">logout</span>
          </button>
        )}
      </header>

      {/* Scrim del drawer modal en móvil */}
      <div className="scrim" onClick={closeDrawer} />

      {/* Navigation drawer */}
      <aside className="nav-drawer" aria-label="Navegación principal">
        <div className="nav-drawer__header">
          <NavLink className="brand" to="/" onClick={closeDrawer}>
            <img src="/turnia-icon.svg" alt="Turnia" />
            <span>Horarios</span>
          </NavLink>
          <button className="icon-btn nav-drawer__close" aria-label="Cerrar menú" onClick={closeDrawer}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <nav className="nav-drawer__nav">
          {groups.map((group) => {
            const isCollapsed = !!collapsed[group.label];
            return (
              <div className="nav-group" key={group.label}>
                <button
                  className="nav-group__header"
                  onClick={() => toggleGroup(group.label)}
                  aria-expanded={!isCollapsed}
                >
                  <span>{group.label}</span>
                  <span className="material-symbols-outlined nav-group__chevron">
                    {isCollapsed ? 'expand_more' : 'expand_less'}
                  </span>
                </button>
                {!isCollapsed && (
                  <ul className="nav-group__items">
                    {group.items.map((item) => (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          end={item.end}
                          onClick={closeDrawer}
                          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        >
                          <Icon name={item.icon} />
                          <span className="nav-item__label">{item.label}</span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>

        {user && (
          <div className="nav-drawer__footer">
            <div className="nav-user">
              <span className="material-symbols-outlined">account_circle</span>
              <span className="nav-user__name">
                {user.nombre}
                {user.esAdmin ? ' · admin' : ''}
              </span>
            </div>
            <button className="nav-logout" onClick={logout}>
              <span className="material-symbols-outlined">logout</span> Salir
            </button>
          </div>
        )}
      </aside>

      <main className="app-main">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
