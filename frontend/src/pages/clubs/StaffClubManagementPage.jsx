import React, { useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../../services/api.js';

const EMPTY_FORM = {
  id: null,
  name: '',
  description: '',
  activity_areas: '',
  is_active: true,
};

export default function StaffClubManagementPage() {
  const [clubs, setClubs] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [assignSelections, setAssignSelections] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [clubsRes, usersRes] = await Promise.all([
        apiRequest('/clubs?includeInactive=true'),
        apiRequest('/clubs/staff/users'),
      ]);
      setClubs(clubsRes.clubs || []);
      setUsers(usersRes.users || []);
    } catch (err) {
      setError(err.message || 'Yönetim verileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmitClub = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const payload = {
        name: form.name,
        description: form.description,
        activity_areas: form.activity_areas
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        is_active: form.is_active,
      };

      if (form.id) {
        await apiRequest(`/clubs/${form.id}`, { method: 'PATCH', body: payload });
        setSuccess('Kulüp bilgileri güncellendi.');
      } else {
        await apiRequest('/clubs', { method: 'POST', body: payload });
        setSuccess('Yeni kulüp oluşturuldu.');
      }

      setForm(EMPTY_FORM);
      await loadData();
    } catch (err) {
      setError(err.message || 'Kulüp kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (club) => {
    setError('');
    setSuccess('');
    setForm({
      id: club.id,
      name: club.name,
      description: club.description,
      activity_areas: (club.activity_areas || []).join(', '),
      is_active: club.is_active,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAssignBoard = async (clubId) => {
    const userId = assignSelections[clubId];
    if (!userId) return;

    setError('');
    setSuccess('');
    try {
      const res = await apiRequest(`/clubs/${clubId}/board-members`, {
        method: 'POST',
        body: { user_id: userId },
      });
      setSuccess(res.message || 'Yönetici atandı.');
      setAssignSelections((prev) => ({ ...prev, [clubId]: '' }));
      await loadData();
    } catch (err) {
      setError(err.message || 'Yönetici atanamadı.');
    }
  };

  const handleRevokeBoard = async (clubId, userId) => {
    setError('');
    setSuccess('');
    try {
      const res = await apiRequest(`/clubs/${clubId}/board-members/${userId}`, {
        method: 'DELETE',
      });
      setSuccess(res.message || 'Yönetici yetkisi kaldırıldı.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Yetki kaldırılamadı.');
    }
  };

  return (
    <main className="container page-content stack-lg">
      <section className="card">
        <h2>{form.id ? 'Kulüp Profilini Düzenle' : 'Yeni Kulüp Oluştur (SKS / Personel)'}</h2>
        <p className="text-muted">
          Yalnızca SKS/Personel yeni kulüp kaydı açabilir, düzenleyebilir ve yönetim kurulu atayabilir.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmitClub} className="form-stack">
          <label className="form-field">
            <span>Kulüp Adı</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Örn: Siber Güvenlik Kulübü"
              required
              minLength={2}
            />
          </label>

          <label className="form-field">
            <span>Açıklama</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Kulübün amacı ve yürüttüğü çalışmalar..."
              required
              minLength={5}
            />
          </label>

          <label className="form-field">
            <span>Faaliyet Alanları (virgülle ayırın)</span>
            <input
              type="text"
              value={form.activity_areas}
              onChange={(e) => setForm((f) => ({ ...f, activity_areas: e.target.value }))}
              placeholder="Web Geliştirme, Yapay Zeka, Seminerler"
            />
          </label>

          {form.id && (
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              />
              <span>Kulüp aktif olarak listelensin</span>
            </label>
          )}

          <div className="btn-row" style={{ marginTop: 0 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Kaydediliyor...' : form.id ? 'Değişiklikleri Kaydet' : 'Kulüp Oluştur'}
            </button>
            {form.id && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setForm(EMPTY_FORM)}
              >
                İptal
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Kayıtlı Kulüpler ve Yönetim Kurulu Atamaları</h2>
        {loading ? (
          <p className="text-muted" style={{ marginTop: '0.75rem' }}>
            Yükleniyor...
          </p>
        ) : (
          <div className="table-responsive" style={{ marginTop: '1rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Kulüp</th>
                  <th>Faaliyet Alanları</th>
                  <th>Atanmış Yöneticiler</th>
                  <th>Yönetici Ata</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {clubs.map((club) => (
                  <tr key={club.id}>
                    <td>
                      <strong>{club.name}</strong>
                      {!club.is_active && (
                        <span className="badge badge-muted" style={{ marginLeft: '0.4rem' }}>
                          Pasif
                        </span>
                      )}
                    </td>
                    <td>{(club.activity_areas || []).join(', ') || '—'}</td>
                    <td>
                      {(club.board_members || []).length === 0 ? (
                        <span className="text-muted">Atanmamış</span>
                      ) : (
                        <div className="stack-xs">
                          {club.board_members.map((bm) => (
                            <div key={bm.id} className="inline-item">
                              <span>{bm.full_name}</span>
                              <button
                                type="button"
                                className="btn-link danger-link"
                                onClick={() => handleRevokeBoard(club.id, bm.id)}
                              >
                                Yetkiyi Al
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="inline-assign">
                        <select
                          aria-label={`${club.name} yönetici seç`}
                          value={assignSelections[club.id] || ''}
                          onChange={(e) =>
                            setAssignSelections((prev) => ({
                              ...prev,
                              [club.id]: e.target.value,
                            }))
                          }
                        >
                          <option value="">Kullanıcı seç...</option>
                          {users.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.full_name} ({u.email})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={!assignSelections[club.id]}
                          onClick={() => handleAssignBoard(club.id)}
                        >
                          Ata
                        </button>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEdit(club)}
                      >
                        Düzenle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
