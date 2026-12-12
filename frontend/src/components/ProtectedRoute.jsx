import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <p>Yetki kontrol ediliyor...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <main className="container page-content">
        <section className="card">
          <h2>403 — Erişim Reddedildi</h2>
          <p className="text-muted">
            Bu sayfayı görüntülemek için gerekli rol yetkisine sahip değilsiniz.
          </p>
          <div className="btn-row">
            <Link to="/" className="btn btn-primary">
              Ana Sayfaya Dön
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return children;
}
