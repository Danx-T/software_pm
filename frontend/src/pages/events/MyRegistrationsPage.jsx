import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api.js';

export default function MyRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [busyEventId, setBusyEventId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/events/my-registrations');
      setRegistrations(data.registrations || []);
    } catch (err) {
      setError(err.message || 'Kayıtlarınız yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  const handleCancel = async (eventId) => {
    setError('');
    setSuccess('');
    setBusyEventId(eventId);
    try {
      await apiRequest(`/events/${eventId}/register`, { method: 'DELETE' });
      setSuccess('Etkinlik kaydınız iptal edildi.');
      await loadRegistrations();
    } catch (err) {
      setError(err.message || 'Kayıt iptal edilemedi.');
    } finally {
      setBusyEventId(null);
    }
  };

  return (
    <main className="container page-content">
      <div className="page-header">
        <div>
          <h2>Etkinlik Kayıtlarım</h2>
          <p className="text-muted">Kayıt olduğunuz tüm kulüp etkinliklerini ve yoklama durumunuzu görün.</p>
        </div>
        <Link to="/events" className="btn btn-primary">
          Tüm Etkinlikler
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="card">Kayıtlarınız yükleniyor...</div>
      ) : registrations.length === 0 ? (
        <div className="card">
          <p className="text-muted">Henüz bir etkinliğe kayıt olmadınız.</p>
          <div className="btn-row">
            <Link to="/events" className="btn btn-primary">
              Etkinliklere Göz At
            </Link>
          </div>
        </div>
      ) : (
        <div className="card" style={{ marginTop: '1rem' }}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Etkinlik</th>
                  <th>Kulüp</th>
                  <th>Tarih / Saat</th>
                  <th>Yer</th>
                  <th>Durum</th>
                  <th>Yoklama</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg) => (
                  <tr key={reg.id}>
                    <td>
                      <strong>{reg.events?.title || 'Etkinlik'}</strong>
                    </td>
                    <td>{reg.events?.clubs?.name || '—'}</td>
                    <td>
                      {reg.events?.event_date || '—'}{' '}
                      {String(reg.events?.event_time || '').slice(0, 5)}
                    </td>
                    <td>{reg.events?.location || '—'}</td>
                    <td>
                      <span
                        className={
                          reg.status === 'registered' ? 'badge badge-success' : 'badge badge-muted'
                        }
                      >
                        {reg.status === 'registered' ? 'Kayıtlı' : 'İptal Edildi'}
                      </span>
                    </td>
                    <td>
                      {reg.attended ? (
                        <span className="badge badge-success">Katıldı</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      {reg.status === 'registered' ? (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={busyEventId === reg.event_id}
                          onClick={() => handleCancel(reg.event_id)}
                        >
                          İptal Et
                        </button>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
