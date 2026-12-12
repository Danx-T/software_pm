import React, { useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const STATUS_META = {
  pending: { label: 'Beklemede', className: 'badge badge-warning' },
  active: { label: 'Aktif', className: 'badge badge-success' },
  rejected: { label: 'Reddedildi', className: 'badge badge-danger' },
  inactive: { label: 'Pasif', className: 'badge badge-muted' },
};

export default function BoardMembershipQueuePage() {
  const { user } = useAuth();
  const clubId = user?.board_club_id;

  const [memberships, setMemberships] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [busyId, setBusyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadMemberships = useCallback(async () => {
    if (!clubId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/memberships/club/${clubId}`);
      setMemberships(data.memberships || []);
    } catch (err) {
      setError(err.message || 'Kulüp üye listesi yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [clubId]);

  useEffect(() => {
    loadMemberships();
  }, [loadMemberships]);

  const handleReview = async (id, decision) => {
    setError('');
    setSuccess('');
    setBusyId(id);
    try {
      const res = await apiRequest(`/memberships/${id}/review`, {
        method: 'PATCH',
        body: { decision },
      });
      setSuccess(res.message || 'Başvuru güncellendi.');
      await loadMemberships();
    } catch (err) {
      setError(err.message || 'İşlem tamamlanamadı.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeactivate = async (id) => {
    setError('');
    setSuccess('');
    setBusyId(id);
    try {
      const res = await apiRequest(`/memberships/${id}/deactivate`, {
        method: 'PATCH',
      });
      setSuccess(res.message || 'Üye pasife alındı.');
      await loadMemberships();
    } catch (err) {
      setError(err.message || 'Üye pasife alınamadı.');
    } finally {
      setBusyId(null);
    }
  };

  if (!clubId) {
    return (
      <main className="container page-content">
        <section className="card">
          <h2>Üye Yönetimi</h2>
          <p className="text-muted">
            Hesabınıza henüz bir kulüp atanmamış. SKS/Personel üzerinden kulüp ataması yapılmalıdır.
          </p>
        </section>
      </main>
    );
  }

  const pendingList = memberships.filter((m) => m.status === 'pending');
  const rosterList = memberships.filter((m) => m.status !== 'pending');

  return (
    <main className="container page-content stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2>Kulüp Üye ve Başvuru Yönetimi</h2>
          <p className="text-muted">
            Yalnızca kendi kulübünüze gelen başvuruları onaylayın, reddedin veya aktif üyeleri
            pasife alın.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="tab-row">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          Bekleyen Başvurular ({pendingList.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'roster' ? 'active' : ''}`}
          onClick={() => setActiveTab('roster')}
        >
          Üye Listesi ({rosterList.length})
        </button>
      </div>

      <section className="card">
        {loading ? (
          <p className="text-muted">Yükleniyor...</p>
        ) : activeTab === 'pending' ? (
          pendingList.length === 0 ? (
            <p className="text-muted">Onay bekleyen kulüp başvurusu yok.</p>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Öğrenci</th>
                    <th>E-posta</th>
                    <th>Başvuru Tarihi</th>
                    <th>İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingList.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <strong>{m.users?.full_name || 'Öğrenci'}</strong>
                      </td>
                      <td>{m.users?.email || '—'}</td>
                      <td>
                        {m.applied_at ? new Date(m.applied_at).toLocaleDateString('tr-TR') : '—'}
                      </td>
                      <td>
                        <div className="inline-item">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={busyId === m.id}
                            onClick={() => handleReview(m.id, 'approve')}
                          >
                            Onayla
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={busyId === m.id}
                            onClick={() => handleReview(m.id, 'reject')}
                          >
                            Reddet
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : rosterList.length === 0 ? (
          <p className="text-muted">Henüz onaylanmış veya geçmiş üye kaydı bulunmuyor.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Üye</th>
                  <th>E-posta</th>
                  <th>Katılım Tarihi</th>
                  <th>Durum</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {rosterList.map((m) => {
                  const meta = STATUS_META[m.status] || { label: m.status, className: 'badge' };
                  return (
                    <tr key={m.id}>
                      <td>
                        <strong>{m.users?.full_name || 'Üye'}</strong>
                      </td>
                      <td>{m.users?.email || '—'}</td>
                      <td>
                        {m.joined_at ? new Date(m.joined_at).toLocaleDateString('tr-TR') : '—'}
                      </td>
                      <td>
                        <span className={meta.className}>{meta.label}</span>
                      </td>
                      <td>
                        {m.status === 'active' ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={busyId === m.id}
                            onClick={() => handleDeactivate(m.id)}
                          >
                            Pasife Al
                          </button>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
