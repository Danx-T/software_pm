import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api.js';

export default function ClubDirectoryPage() {
  const [clubs, setClubs] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedClub, setSelectedClub] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest('/clubs')
      .then((data) => {
        if (active) {
          setClubs(data.clubs || []);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Kulüpler yüklenemedi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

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
            Üniversitedeki aktif öğrenci kulüplerini, açıklamalarını ve faaliyet alanlarını inceleyin.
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

      {loading ? (
        <div className="card">Kulüpler yükleniyor...</div>
      ) : filtered.length === 0 ? (
        <div className="card text-muted">Aramanıza uygun aktif kulüp bulunamadı.</div>
      ) : (
        <div className="card-grid">
          {filtered.map((club) => (
            <article key={club.id} className="card club-card">
              <div>
                <h3>{club.name}</h3>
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
          ))}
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
