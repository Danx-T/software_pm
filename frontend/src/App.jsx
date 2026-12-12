import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import SignupPage from './pages/auth/SignupPage.jsx';
import AccountSettingsPage from './pages/auth/AccountSettingsPage.jsx';

function ModulePlaceholder({ title, wbs, description }) {
  return (
    <main className="container page-content">
      <section className="card">
        <span className="badge">WBS {wbs}</span>
        <h2 style={{ marginTop: '0.5rem' }}>{title}</h2>
        <p className="text-muted">{description}</p>
      </section>
    </main>
  );
}

function DashboardHome() {
  const { user } = useAuth();

  return (
    <main className="container page-content">
      <section className="card">
        <h2>Hoş geldiniz, {user.full_name}</h2>
        <p className="text-muted">
          Üst menüden rolünüze uygun modüllere geçebilir, hesap ayarlarınızı ve KVKK tercihlerinizi
          yönetebilirsiniz.
        </p>
        <div className="btn-row">
          <Link to="/clubs" className="btn btn-primary">
            Kulüp Rehberine Git
          </Link>
          <Link to="/account" className="btn btn-secondary">
            Hesap Ayarları &amp; KVKK
          </Link>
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
      <Navbar />

      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/signup" element={user ? <Navigate to="/" replace /> : <SignupPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountSettingsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/clubs"
          element={
            <ProtectedRoute>
              <ModulePlaceholder
                wbs="4.1.1"
                title="Kulüp Rehberi"
                description="Tüm aktif öğrenci kulüplerinin profilleri ve faaliyet alanları."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/clubs"
          element={
            <ProtectedRoute allowedRoles={['staff']}>
              <ModulePlaceholder
                wbs="4.1.1"
                title="SKS Kulüp ve Yönetici Yönetimi"
                description="Yalnızca SKS/Personel erişimi: kulüp ekleme, düzenleme ve yönetici atama."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/memberships"
          element={
            <ProtectedRoute allowedRoles={['student', 'board_member']}>
              <ModulePlaceholder
                wbs="4.1.2"
                title="Üyeliklerim"
                description="Kulüp başvurularınız ve aktif üyelik durumlarınız."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/board/members"
          element={
            <ProtectedRoute allowedRoles={['board_member']}>
              <ModulePlaceholder
                wbs="4.1.2"
                title="Kulüp Üye ve Başvuru Yönetimi"
                description="Yalnızca Kulüp Yönetimi erişimi: başvuru onay/red ve aktif üye listesi."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/surveys"
          element={
            <ProtectedRoute allowedRoles={['student', 'board_member']}>
              <ModulePlaceholder
                wbs="4.2.1"
                title="Aktif Anketler"
                description="Yayınlanan kulüp anketlerini görüntüleyip tek seferlik yanıtlayın."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/board/surveys"
          element={
            <ProtectedRoute allowedRoles={['board_member']}>
              <ModulePlaceholder
                wbs="4.2.1"
                title="Anket Oluşturucu ve Sonuçlar"
                description="Yalnızca Kulüp Yönetimi erişimi: 3 soru tipli anket oluşturma ve özet sonuçlar."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/events"
          element={
            <ProtectedRoute allowedRoles={['student', 'board_member']}>
              <ModulePlaceholder
                wbs="4.3.1"
                title="Yaklaşan Etkinlikler"
                description="Tek tıkla etkinlik kaydı ve iptal."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-registrations"
          element={
            <ProtectedRoute allowedRoles={['student', 'board_member']}>
              <ModulePlaceholder
                wbs="4.3.1"
                title="Etkinlik Kayıtlarım"
                description="Kayıt olduğunuz tüm etkinlikler."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/board/events"
          element={
            <ProtectedRoute allowedRoles={['board_member']}>
              <ModulePlaceholder
                wbs="4.3.1"
                title="Etkinlik Yönetimi ve Yoklama"
                description="Yalnızca Kulüp Yönetimi erişimi: etkinlik ekleme ve yoklama işaretleme."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={['board_member', 'staff']}>
              <ModulePlaceholder
                wbs="4.4.1"
                title="Özet Raporlar ve CSV Dışa Aktarım"
                description="Katılım, üyelik ve anket özetleri ile Excel uyumlu UTF-8 BOM CSV indirme."
              />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </div>
  );
}
