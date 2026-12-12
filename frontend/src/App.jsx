import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import SignupPage from './pages/auth/SignupPage.jsx';

function HomeView() {
  const { user, logout } = useAuth();

  return (
    <main className="container page-content">
      <section className="card">
        <h2>Hoş geldiniz, {user.full_name}</h2>
        <p className="text-muted">
          Rolünüz: <span className="badge">{user.role}</span> • E-posta: {user.email}
        </p>
        <p className="text-muted">
          Oturumunuz Supabase Auth üzerinden doğrulandı. Kulüp, üyelik, anket ve etkinlik
          modülleri rolünüze göre açılacaktır.
        </p>
        <div className="btn-row">
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Çıkış Yap
          </button>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <p>ClubHub yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link">
            <h1>ClubHub</h1>
          </Link>
          {!user && (
            <nav className="header-actions">
              <Link to="/login" className="nav-link">
                Giriş
              </Link>
              <Link to="/signup" className="nav-link nav-link-outline">
                Kayıt Ol
              </Link>
            </nav>
          )}
        </div>
      </header>

      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/signup" element={user ? <Navigate to="/" replace /> : <SignupPage />} />
        <Route path="/" element={user ? <HomeView /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </div>
  );
}
