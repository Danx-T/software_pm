import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import ConfirmDeleteModal from '../../components/ConfirmDeleteModal.jsx';

const ROLE_LABELS = {
  student: 'Öğrenci',
  board_member: 'Kulüp Yöneticisi',
  staff: 'SKS / Personel',
};

export default function AccountSettingsPage() {
  const { user, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleConfirmDelete = async () => {
    setError('');
    setDeleting(true);
    try {
      await deleteAccount();
      navigate('/signup', { replace: true });
    } catch (err) {
      setError(err.message || 'Hesap silinirken bir hata oluştu.');
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="container page-content">
      <div className="stack-lg">
        <section className="card">
          <h2>Hesap Bilgileri ve KVKK</h2>
          <p className="text-muted">
            ClubHub yalnızca minimum kişisel verilerinizi (ad-soyad ve e-posta) Supabase AB
            (`eu-central-1`) sunucusunda saklar.
          </p>

          <dl className="profile-grid">
            <div>
              <dt>Ad Soyad</dt>
              <dd>{user.full_name}</dd>
            </div>
            <div>
              <dt>E-posta</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Rol</dt>
              <dd>
                <span className="badge">{ROLE_LABELS[user.role] || user.role}</span>
              </dd>
            </div>
            <div>
              <dt>KVKK Açık Rıza</dt>
              <dd>
                {user.kvkk_consent
                  ? `Onaylandı (${user.kvkk_consent_at ? new Date(user.kvkk_consent_at).toLocaleString('tr-TR') : 'Kayıtlı'})`
                  : 'Onay bekliyor'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="card danger-card">
          <h2>Tehlikeli Bölge — KVKK Veri Silme Hakkı</h2>
          <p className="text-muted">
            Hesabınızı sildiğinizde tüm kişisel bilgileriniz ve kayıtlı işlemleriniz kalıcı olarak
            temizlenir.
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="btn-row">
            <button type="button" className="btn btn-danger" onClick={() => setDeleteOpen(true)}>
              Hesabımı Sil
            </button>
          </div>
        </section>
      </div>

      <ConfirmDeleteModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </main>
  );
}
