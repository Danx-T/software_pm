import React, { useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const EMPTY_EVENT = {
  id: null,
  title: '',
  event_date: '',
  event_time: '14:00',
  location: '',
  description: '',
};

export default function BoardEventsAttendancePage() {
  const { user } = useAuth();
  const clubId = user?.board_club_id;

  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(EMPTY_EVENT);
  const [attendanceModal, setAttendanceModal] = useState(null);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBoardEvents = useCallback(async () => {
    if (!clubId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest('/events/board');
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message || 'Kulüp etkinlikleri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [clubId]);

  useEffect(() => {
    loadBoardEvents();
  }, [loadBoardEvents]);

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const payload = {
        title: form.title,
        event_date: form.event_date,
        event_time: form.event_time,
        location: form.location,
        description: form.description || null,
      };

      if (form.id) {
        await apiRequest(`/events/${form.id}`, { method: 'PATCH', body: payload });
        setSuccess('Etkinlik bilgileri güncellendi.');
      } else {
        await apiRequest('/events', { method: 'POST', body: payload });
        setSuccess('Yeni etkinlik oluşturuldu ve öğrencilere açıldı.');
      }

      setForm(EMPTY_EVENT);
      await loadBoardEvents();
    } catch (err) {
      setError(err.message || 'Etkinlik kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (ev) => {
    setError('');
    setSuccess('');
    setForm({
      id: ev.id,
      title: ev.title,
      event_date: ev.event_date,
      event_time: String(ev.event_time || '14:00').slice(0, 5),
      location: ev.location,
      description: ev.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAttendance = async (eventId) => {
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/events/${eventId}/attendance`);
      const map = {};
      for (const row of data.attendees || []) {
        map[row.id] = Boolean(row.attended);
      }
      setAttendanceMap(map);
      setAttendanceModal(data);
    } catch (err) {
      setError(err.message || 'Yoklama listesi yüklenemedi.');
    }
  };

  const toggleAllAttendance = (checked) => {
    if (!attendanceModal) return;
    const next = {};
    for (const row of attendanceModal.attendees || []) {
      next[row.id] = checked;
    }
    setAttendanceMap(next);
  };

  const handleSaveAttendance = async () => {
    if (!attendanceModal) return;
    const entries = (attendanceModal.attendees || []).map((row) => ({
      registration_id: row.id,
      attended: Boolean(attendanceMap[row.id]),
    }));

    if (entries.length === 0) {
      setAttendanceModal(null);
      return;
    }

    setSavingAttendance(true);
    setError('');
    try {
      await apiRequest(`/events/${attendanceModal.event.id}/attendance`, {
        method: 'PATCH',
        body: { entries },
      });
      setSuccess(`"${attendanceModal.event.title}" etkinliği için yoklama kaydedildi.`);
      setAttendanceModal(null);
      await loadBoardEvents();
    } catch (err) {
      setError(err.message || 'Yoklama kaydedilemedi.');
    } finally {
      setSavingAttendance(false);
    }
  };

  if (!clubId) {
    return (
      <main className="container page-content">
        <section className="card">
          <h2>Etkinlik ve Yoklama Yönetimi</h2>
          <p className="text-muted">Hesabınıza atanmış bir kulüp bulunmuyor.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="container page-content stack-lg">
      <section className="card">
        <h2>{form.id ? 'Etkinliği Düzenle' : 'Yeni Etkinlik Oluştur'}</h2>
        <p className="text-muted">
          Kulüp yöneticileri doğrudan etkinlik kaydı ekleyebilir; öğrenciler anında tek tıkla kayıt
          olabilir.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSaveEvent} className="form-stack">
          <label className="form-field">
            <span>Etkinlik Başlığı</span>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Örn: React ve Supabase Atölyesi"
              required
              minLength={2}
            />
          </label>

          <div className="profile-grid" style={{ marginTop: 0 }}>
            <label className="form-field">
              <span>Tarih</span>
              <input
                type="date"
                value={form.event_date}
                onChange={(e) => setForm((f) => ({ ...f, event_date: e.target.value }))}
                required
              />
            </label>

            <label className="form-field">
              <span>Saat</span>
              <input
                type="time"
                value={form.event_time}
                onChange={(e) => setForm((f) => ({ ...f, event_time: e.target.value }))}
                required
              />
            </label>

            <label className="form-field">
              <span>Yer</span>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="Örn: B Blok Lab 204"
                required
                minLength={2}
              />
            </label>
          </div>

          <label className="form-field">
            <span>Açıklama (İsteğe bağlı)</span>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Etkinlik hakkında kısa açıklama..."
            />
          </label>

          <div className="btn-row" style={{ marginTop: 0 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Kaydediliyor...' : form.id ? 'Değişiklikleri Kaydet' : 'Etkinlik Ekle'}
            </button>
            {form.id && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setForm(EMPTY_EVENT)}
              >
                İptal
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Kulüp Etkinlikleri ve Yoklama</h2>
        {loading ? (
          <p className="text-muted" style={{ marginTop: '0.75rem' }}>
            Yükleniyor...
          </p>
        ) : events.length === 0 ? (
          <p className="text-muted" style={{ marginTop: '0.75rem' }}>
            Henüz etkinlik oluşturmadınız.
          </p>
        ) : (
          <div className="table-responsive" style={{ marginTop: '1rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Etkinlik</th>
                  <th>Tarih / Saat</th>
                  <th>Yer</th>
                  <th>Kayıtlı</th>
                  <th>Katılan</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td>
                      <strong>{ev.title}</strong>
                    </td>
                    <td>
                      {ev.event_date} {String(ev.event_time || '').slice(0, 5)}
                    </td>
                    <td>{ev.location}</td>
                    <td>{ev.registered_count ?? 0}</td>
                    <td>{ev.attended_count ?? 0}</td>
                    <td>
                      <div className="inline-item">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => openAttendance(ev.id)}
                        >
                          Yoklama Al
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => startEdit(ev)}
                        >
                          Düzenle
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {attendanceModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="attendance-title"
        >
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h2 id="attendance-title">{attendanceModal.event.title} — Yoklama Listesi</h2>
                <p className="text-muted">
                  Kayıtlı Öğrenci: {(attendanceModal.attendees || []).length}
                </p>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setAttendanceModal(null)}
                aria-label="Kapat"
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              {(attendanceModal.attendees || []).length === 0 ? (
                <p className="text-muted">Bu etkinliğe henüz kayıtlı öğrenci yok.</p>
              ) : (
                <>
                  <div className="inline-item">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => toggleAllAttendance(true)}
                    >
                      Tümünü Katıldı İşaretle
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => toggleAllAttendance(false)}
                    >
                      Seçimi Temizle
                    </button>
                  </div>

                  <div className="stack-xs">
                    {attendanceModal.attendees.map((row) => (
                      <label key={row.id} className="question-box" style={{ cursor: 'pointer' }}>
                        <div className="inline-item" style={{ justifyContent: 'space-between' }}>
                          <span className="checkbox-row">
                            <input
                              type="checkbox"
                              checked={Boolean(attendanceMap[row.id])}
                              onChange={(e) =>
                                setAttendanceMap((prev) => ({
                                  ...prev,
                                  [row.id]: e.target.checked,
                                }))
                              }
                            />
                            <span>
                              <strong>{row.users?.full_name || 'Öğrenci'}</strong> (
                              {row.users?.email || '—'})
                            </span>
                          </span>
                          <span
                            className={
                              attendanceMap[row.id] ? 'badge badge-success' : 'badge badge-muted'
                            }
                          >
                            {attendanceMap[row.id] ? 'Katıldı' : 'Katılmadı'}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setAttendanceModal(null)}
                disabled={savingAttendance}
              >
                Kapat
              </button>
              {(attendanceModal.attendees || []).length > 0 && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSaveAttendance}
                  disabled={savingAttendance}
                >
                  {savingAttendance ? 'Kaydediliyor...' : 'Yoklamayı Kaydet'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
