import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavigationLinks = () => {
    if (user?.role === 'DOCTOR') {
      return [
        { path: '/doctor', label: 'Панель врача' },
        { path: '/doctor/schedule', label: 'Мое расписание' },
        { path: '/doctor/patients', label: 'Пациенты' },
        { path: '/doctor/reports', label: 'Отчеты' },
      ];
    } else if (user?.role === 'REGISTRAR') {
      return [
        { path: '/registrar', label: 'Панель регистратора' },
        { path: '/registrar/doctors', label: 'Врачи' },
        { path: '/registrar/patients', label: 'Пациенты' },
        { path: '/registrar/schedules', label: 'Расписание' },
        { path: '/registrar/reports', label: 'Отчеты' },
      ];
    }
    return [];
  };

  return (
    <header className="navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <a href="/" className="nav-logo">
            🏥 Управление поликлиникой
          </a>
        </div>

        {user && (
          <div className="nav-menu">
            <nav>
              {getNavigationLinks().map((link) => (
                <a
                  key={link.path}
                  href={link.path}
                  className="nav-link"
                  style={{ marginRight: '20px', textDecoration: 'none', color: 'var(--gray-700)' }}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="user-section">
              <span className="user-name">{user.login}</span>
              <span className={`user-role ${user.role}`}>
                {user.role === 'DOCTOR' ? 'Врач' : 'Регистратор'}
              </span>
            </div>

            <div className="nav-actions">
              <button
                className="logout-btn"
                onClick={handleLogout}
              >
                Выйти
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;