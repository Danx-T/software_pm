import React, { useEffect, useState, useCallback } from 'react';
import { apiRequest, downloadAuthenticatedFile } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function SummaryReportsPage() {
  const { user } = useAuth();
  const isStaff = user?.role === 'staff';

  const [clubReport, setClubReport] = useState(null);
  const [overview, setOverview] = useState(null);
  const [selectedClubId, setSelectedClubId] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBoardReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/reports/summary');
      setClubReport(data);
    } catch (err) {
      setError(err.message || 'Kulüp raporu yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStaffOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/reports/overview');
      setOverview(data);
    } catch (err) {
      setError(err.message || 'Genel kulüp özeti yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isStaff) {
      loadStaffOverview();
    } else if (user?.board_club_id) {
      loadBoardReport();
    } else {
      setLoading(false);
    }
  }, [isStaff, user?.board_club_id, loadBoardReport, loadStaffOverview]);

  const handleInspectClub = async (clubId) => {
    setSelectedClubId(clubId);
    if (!clubId) {
      setClubReport(null);
      return;
    }
    setError('');
    try {
      const data = await apiRequest(`/reports/summary?clubId=${clubId}`);
      setClubReport(data);
    } catch (err) {
      setError(err.message || 'Kulüp detay raporu yüklenemedi.');
    }
  };

  const handleDownloadCsv = async (clubId = null, status = 'active') => {
    setError('');
    setDownloading(true);
    try {
      const params = new URLSearchParams();
      if (clubId) params.set('clubId', clubId);
      if (status) params.set('status', status);
      await downloadAuthenticatedFile(
        `/reports/members/csv?${params.toString()}`,
        'clubhub-uyeler.csv'
      );
    } catch (err) {
      setError(err.message || 'CSV dosyası indirilemedi.');
    } finally {
      setDownloading(false);
    }
  };

  if (!isStaff && !user?.board_club_id) {
    return (
      <main className="container page-content">
        <section className="card">
          <h2>Özet Raporlar</h2>
          <p className="text-muted">Hesabınıza atanmış bir kulüp bulunmuyor.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="container page-content stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2>{isStaff ? 'SKS Tüm Kulüpler Özet Raporu' : 'Kulüp Özet Raporları'}</h2>
          <p className="text-muted">
            Canlı veritabanından hesaplanan etkinlik katılım, aktif üye ve anket özetleri.
          </p>
        </div>

        <div className="inline-item">
          <button
            type="button"
            className="btn btn-primary"
            disabled={downloading}
            onClick={() => handleDownloadCsv(isStaff ? selectedClubId || null : null, 'active')}
          >
            {downloading ? 'Hazırlanıyor...' : 'Üye Listesini CSV İndir'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={downloading}
            onClick={() => handleDownloadCsv(isStaff ? selectedClubId || null : null, 'all')}
          >
            Tüm Üye Geçmişi (CSV)
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">Rapor verileri hesaplanıyor...</div>
      ) : (
        <>
          {isStaff && overview && (
            <>
              <div className="kpi-grid">
                <div className="card kpi-card">
                  <span className="kpi-label">Toplam Kulüp</span>
                  <strong className="kpi-value">{overview.totals.total_clubs}</strong>
                </div>
                <div className="card kpi-card">
                  <span className="kpi-label">Toplam Aktif Üye</span>
                  <strong className="kpi-value">{overview.totals.active_members}</strong>
                </div>
                <div className="card kpi-card">
                  <span className="kpi-label">Toplam Etkinlik / Kayıt</span>
                  <strong className="kpi-value">
                    {overview.totals.event_count} / {overview.totals.event_registrations}
                  </strong>
                </div>
                <div className="card kpi-card">
                  <span className="kpi-label">Toplam Anket Yanıtı</span>
                  <strong className="kpi-value">{overview.totals.survey_responses}</strong>
                </div>
              </div>

              <section className="card">
                <h2>Kulüp Bazlı Genel Özet</h2>
                <div className="table-responsive" style={{ marginTop: '1rem' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Kulüp</th>
                        <th>Aktif Üye</th>
                        <th>Bekleyen</th>
                        <th>Etkinlik</th>
                        <th>Katılım Oranı</th>
                        <th>Anket Yanıtı</th>
                        <th>İşlem</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.clubs.map((c) => (
                        <tr key={c.club_id}>
                          <td>
                            <strong>{c.club_name}</strong>
                          </td>
                          <td>{c.active_members}</td>
                          <td>{c.pending_applications}</td>
                          <td>{c.event_count}</td>
                          <td>%{c.attendance_rate}</td>
                          <td>{c.survey_responses}</td>
                          <td>
                            <div className="inline-item">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleInspectClub(c.club_id)}
                              >
                                Detay
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                disabled={downloading}
                                onClick={() => handleDownloadCsv(c.club_id, 'active')}
                              >
                                CSV
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {clubReport && (
            <>
              {isStaff && (
                <div className="info-box">
                  <strong>Seçili Kulüp Detayı:</strong> {clubReport.club.name}
                </div>
              )}

              <div className="kpi-grid">
                <div className="card kpi-card">
                  <span className="kpi-label">Aktif Üye</span>
                  <strong className="kpi-value">{clubReport.kpis.active_members}</strong>
                </div>
                <div className="card kpi-card">
                  <span className="kpi-label">Toplam Etkinlik</span>
                  <strong className="kpi-value">{clubReport.kpis.total_events}</strong>
                </div>
                <div className="card kpi-card">
                  <span className="kpi-label">Ortalama Yoklama Oranı</span>
                  <strong className="kpi-value">%{clubReport.kpis.average_attendance_rate}</strong>
                </div>
                <div className="card kpi-card">
                  <span className="kpi-label">Anket Yanıtı</span>
                  <strong className="kpi-value">{clubReport.kpis.total_survey_responses}</strong>
                </div>
              </div>

              <section className="card">
                <h2>Etkinlik Katılım Özeti</h2>
                {clubReport.events.length === 0 ? (
                  <p className="text-muted" style={{ marginTop: '0.75rem' }}>
                    Henüz etkinlik kaydı yok.
                  </p>
                ) : (
                  <div className="table-responsive" style={{ marginTop: '1rem' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Etkinlik</th>
                          <th>Tarih</th>
                          <th>Yer</th>
                          <th>Kayıtlı</th>
                          <th>Katılan</th>
                          <th>Oran</th>
                        </tr>
                      </thead>
                      <tbody>
                        {clubReport.events.map((ev) => (
                          <tr key={ev.id}>
                            <td>
                              <strong>{ev.title}</strong>
                            </td>
                            <td>{ev.event_date}</td>
                            <td>{ev.location}</td>
                            <td>{ev.registered_count}</td>
                            <td>{ev.attended_count}</td>
                            <td>%{ev.attendance_rate}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="card">
                <h2>Anket Sonuç Özetleri</h2>
                {clubReport.surveys.length === 0 ? (
                  <p className="text-muted" style={{ marginTop: '0.75rem' }}>
                    Henüz anket kaydı yok.
                  </p>
                ) : (
                  <div className="table-responsive" style={{ marginTop: '1rem' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Anket</th>
                          <th>Gizlilik</th>
                          <th>Durum</th>
                          <th>Toplam Yanıt</th>
                          <th>Ortalama Puan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {clubReport.surveys.map((sv) => (
                          <tr key={sv.id}>
                            <td>
                              <strong>{sv.title}</strong>
                            </td>
                            <td>{sv.is_anonymous ? 'Anonim' : 'Kimlikli'}</td>
                            <td>
                              <span className="badge">{sv.status}</span>
                            </td>
                            <td>{sv.response_count}</td>
                            <td>{sv.average_rating !== null ? `${sv.average_rating} / 5` : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="card">
                <h2>Aktif Üye Listesi ({clubReport.active_member_roster.length})</h2>
                {clubReport.active_member_roster.length === 0 ? (
                  <p className="text-muted" style={{ marginTop: '0.75rem' }}>
                    Henüz aktif üye bulunmuyor.
                  </p>
                ) : (
                  <div className="table-responsive" style={{ marginTop: '1rem' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Ad Soyad</th>
                          <th>E-posta</th>
                          <th>Katılım Tarihi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {clubReport.active_member_roster.map((m) => (
                          <tr key={m.id}>
                            <td>
                              <strong>{m.full_name}</strong>
                            </td>
                            <td>{m.email}</td>
                            <td>
                              {m.joined_at
                                ? new Date(m.joined_at).toLocaleDateString('tr-TR')
                                : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </>
      )}
    </main>
  );
}
