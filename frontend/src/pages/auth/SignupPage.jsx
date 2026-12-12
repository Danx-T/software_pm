import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import KvkkConsentModal from '../../components/KvkkConsentModal.jsx';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [kvkkConsent, setKvkkConsent] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!kvkkConsent) {
      setError('Kayıt olabilmek için KVKK aydınlatma metnini onaylamanız zorunludur.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        full_name: fullName,
        email,
        password,
        kvkk_consent: kvkkConsent,
      });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Kayıt işlemi tamamlanamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <h2>ClubHub Kayıt Ol</h2>
        <p className="text-muted">
          Yalnızca ad-soyad ve e-posta ile hızlıca öğrenci hesabı oluşturun.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="form-field">
            <span>Ad Soyad</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ayşe Yılmaz"
              required
              minLength={2}
              autoComplete="name"
            />
          </label>

          <label className="form-field">
            <span>E-posta Adresi</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ayse@halic.edu.tr"
              required
              autoComplete="email"
            />
          </label>

          <label className="form-field">
            <span>Şifre (en az 6 karakter)</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 6 karakter"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>

          <div className="kvkk-box">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={kvkkConsent}
                onChange={(e) => setKvkkConsent(e.target.checked)}
              />
              <span>
                <strong>KVKK Aydınlatma Metni</strong>&apos;ni okudum; verilerimin{' '}
                <strong>Supabase AB (eu-central-1)</strong> sunucusunda saklanmasına açık rıza
                veriyorum.
              </span>
            </label>
            <button
              type="button"
              className="btn-link"
              onClick={() => setModalOpen(true)}
            >
              KVKK Aydınlatma Metnini İncele
            </button>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting || !kvkkConsent}
          >
            {submitting ? 'Hesap oluşturuluyor...' : 'Kayıt Ol'}
          </button>
        </form>

        <p className="auth-footer">
          Zaten hesabınız var mı? <Link to="/login">Giriş Yap</Link>
        </p>
      </div>

      <KvkkConsentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onAccept={() => setKvkkConsent(true)}
      />
    </div>
  );
}
