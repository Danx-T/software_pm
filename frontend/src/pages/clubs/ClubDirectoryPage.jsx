import React, { useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const STATUS_META = {
  pending: { label: 'Başvuru Beklemede', className: 'badge badge-warning' },
  active: { label: 'Aktif Üye', className: 'badge badge-success' },
  rejected: { label: 'Reddedildi', className: 'badge badge-danger' },
  inactive: { label: 'Pasif Üyelik', className: 'badge badge-muted' },
};

export default function ClubDirectoryPage() {
  const { user } = useAuth();
  const canApply = user?.role === 'student' || user?.role === 'board_member';

  const [clubs, setClubs] = useState([]);
  const [myMemberships, setMyMemberships] = useState({});
  const [search, setSearch] = useState('');
  const [selectedClub, setSelectedClub] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [applyingId, setApplyingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const requests = [apiRequest('/clubs')];
      if (canApply) {
        requests.push(apiRequest('/memberships/me'));
      }

      const [clubsRes, memRes] = await Promise.all(requests);
      setClubs(clubsRes.clubs || []);

      if (memRes?.memberships) {
        const map = {};
        for (const m of memRes.memberships) {
          map[m.club_id] = m;
        }
        setMyMemberships(map);
      }
    } catch (err) {
      setError(err.message || 'Kulüpler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [canApply]);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  const handleApply = async (clubId) => {
    setError('');
    setSuccess('');
    setApplyingId(clubId);
    try {
      const res = await apiRequest('/memberships/apply', {
        method: 'POST',
        body: { club_id: clubId },
      });
      setSuccess(res.message || 'Kulüp başvurunuz alındı.');
      setMyMemberships((prev) => ({
        ...prev,
        [clubId]: res.membership,
      }));
    } catch (err) {
      setError(err.message || 'Başvuru gönderilemedi.');
    } finally {
      setApplyingId(null);
    }
  };

  const openDetail = async (clubId) => {
    setDetailLoading(true);
    try {
      const data = await apiRequest(`/clubs/${clubId}`);
      setSelectedClub(data.club);
    } catch (err) {
      setError(err.message || 'Kulüp detayı alınamadı.');
    } finally {
      setDetailLoading(false);
    }
  };

  const filtered = clubs.filter((club) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      club.name.toLowerCase().includes(q) ||
      club.description.toLowerCase().includes(q) ||
      (club.activity_areas || []).some((area) => area.toLowerCase().includes(q))
    );
  });

  return (
    <main className="container page-content">
      <div className="page-header">
        <div>
          <h2>Kulüp Rehberi</h2>
          <p className="text-muted">
            Aktif öğrenci kulüplerini inceleyin ve ilginizi çeken kulüplere tek tıkla başvurun.
          </p>
        </div>

        <input
          type="search"
          className="search-input"
          placeholder="Kulüp veya faaliyet alanı ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="card">Kulüpler yükleniyor...</div>
      ) : filtered.length === 0 ? (
        <div className="card text-muted">Aramanıza uygun aktif kulüp bulunamadı.</div>
      ) : (
        <div className="card-grid" style={{ marginTop: '1rem' }}>
          {filtered.map((club) => {
            const mem = myMemberships[club.id];
            const statusMeta = mem ? STATUS_META[mem.status] : null;
            const isBlocked = mem && (mem.status === 'pending' || mem.status === 'active');

            return (
              <article key={club.id} className="card club-card">
                <div>
                  <div className="card-title-row">
                    <h3>{club.name}</h3>
                    {statusMeta && <span className={statusMeta.className}>{statusMeta.label}</span>}
                  </div>
                  <p className="text-muted" style={{ marginTop: '0.4rem' }}>
                    {club.description}
                  </p>

                  {(club.activity_areas || []).length > 0 && (
                    <div className="chip-row">
                      {club.activity_areas.map((area) => (
                        <span key={area} className="chip">
                          {area}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="club-card-footer">
                  {canApply && (
                    <button
                      type="button"
                      className="btn btn-primary btn-full"
                      disabled={isBlocked || applyingId === club.id}
                      onClick={() => handleApply(club.id)}
                    >
                      {applyingId === club.id
                        ? 'Başvuruluyor...'
                        : mem?.status === 'active'
                          ? 'Aktif Üyesiniz'
                          : mem?.status === 'pending'
                            ? 'Başvuru Beklemede'
                            : mem
                              ? 'Tekrar Başvur'
                              : 'Kulübe Başvur'}
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-secondary btn-full"
                    onClick={() => openDetail(club.id)}
                    disabled={detailLoading}
                  >
                    Detayları İncele
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedClub && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="club-detail-title"
        >
          <div className="modal-card">
            <div className="modal-header">
              <h2 id="club-detail-title">{selectedClub.name}</h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setSelectedClub(null)}
                aria-label="Kapat"
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <p>{selectedClub.description}</p>

              <div className="chip-row">
                {(selectedClub.activity_areas || []).map((area) => (
                  <span key={area} className="chip">
                    {area}
                  </span>
                ))}
              </div>

              <div className="info-box">
                <strong>Aktif Üye Sayısı:</strong> {selectedClub.active_member_count ?? 0}
              </div>

              <div>
                <strong>Yönetim Kurulu:</strong>
                {(selectedClub.board_members || []).length === 0 ? (
                  <p className="text-muted">Henüz atanmış yönetici yok.</p>
                ) : (
                  <ul className="plain-list" style={{ marginTop: '0.35rem' }}>
                    {selectedClub.board_members.map((m) => (
                      <li key={m.id}>
                        {m.full_name} ({m.email})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSelectedClub(null)}
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
