import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useProgramme } from '@/contexts/ProgrammeContext';
import ProgrammeSelector from './ProgrammeSelector';
import styles from './Layout.module.css';

const NAV_ITEMS: Array<{ to: string; label: string; programmes: string[] }> = [
  { to: '/', label: 'At a Glance', programmes: ['YP', 'STEM'] },
  { to: '/schools', label: 'Schools', programmes: ['YP', 'STEM'] },
  { to: '/zones', label: 'Zones', programmes: ['YP', 'STEM'] },
  { to: '/stem-pipeline', label: 'STEM Pipeline', programmes: ['STEM'] },
  { to: '/quizzes', label: 'Quizzes', programmes: ['YP'] },
  { to: '/documentation', label: 'Documentation', programmes: ['YP'] },
  { to: '/comparison', label: 'Year-on-Year', programmes: ['YP'] },
  { to: '/roadmap', label: 'Roadmap', programmes: ['YP'] },
  { to: '/teams', label: 'Teams', programmes: ['YP'] },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { programme } = useProgramme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const visibleItems = NAV_ITEMS.filter((item) =>
    item.programmes.includes(programme)
  );

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className={styles.wrapper}>
      <button
        className={styles.hamburger}
        onClick={() => setSidebarOpen((prev) => !prev)}
        aria-label="Toggle navigation"
      >
        {sidebarOpen ? '✕' : '☰'}
      </button>

      {sidebarOpen && (
        <div
          className={styles.overlay}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}
      >
        <div className={styles.logo}>
          GSL Dashboard
          <span className={styles.logoSub}>GetSetLearn</span>
        </div>
        <ProgrammeSelector />
        <nav className={styles.nav}>
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <span className={styles.userInfo}>{user?.username}</span>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
