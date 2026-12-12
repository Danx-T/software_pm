import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ROLE_LABELS = {
  student: 'Öğrenci',
  board_member: 'Kulüp Yönetimi',
  staff: 'SKS / Personel',
};

function getNavItems(role) {
  if (role === 'staff') {
    return [
      { to: '/clubs', label: 'Kulüp Rehberi' },
      { to: '/staff/clubs', label: 'SKS Yönetimi' },
      { to: '/reports', label: 'Raporlar' },
      { to: '/account', label: 'Hesabım' },
    ];
  }

  if (role === 'board_member') {
    return [
      { to: '/clubs', label: 'Kulüpler' },
      { to: '/events', label: 'Etkinlikler' },
      { to: '/surveys', label: 'Anketler' },
      { to: '/board/members', label: 'Üye Yönetimi' },
      { to: '/board/surveys', label: 'Anket Yönetimi' },
      { to: '/board/events', label: 'Etkinlik Yönetimi' },
      { to: '/reports', label: 'Raporlar' },
      { to: '/account', label: 'Hesabım' },
    ];
  }

  // Default: student (cannot see board or staff links — AC5)
  return [
    { to: '/clubs', label: 'Kulüpler' },
    { to: '/memberships', label: 'Üyeliklerim' },
    { to: '/events', label: 'Etkinlikler' },
    { to: '/my-registrations', label: 'Kayıtlarım' },
    { to: '/surveys', label: 'Anketler' },
    { to: '/account', label: 'Hesabım' },
  ];
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const navItems = user ? getNavItems(user.role) : [];

  return (
    <header className="app-header">
      <div className="container header-inner">
        <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
          <h1>ClubHub</h1>
        </Link>

        {!user ? (
          <nav className="header-actions">
            <Link to="/login" className="nav-link">
              Giriş
            </Link>
            <Link to="/signup" className="nav-link nav-link-outline">
              Kayıt Ol
            </Link>
          </nav>
        ) : (
          <>
            <button
              type="button"
              className="menu-toggle"
              aria-label="Menüyü aç/kapat"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? '✕' : '☰'}
            </button>

            <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
              <div className="nav-links">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>

              <div className="nav-user">
                <span className="role-pill">{ROLE_LABELS[user.role] || user.role}</span>
                <button type="button" className="btn-nav-logout" onClick={handleLogout}>
                  Çıkış
                </button>
              </div>
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
