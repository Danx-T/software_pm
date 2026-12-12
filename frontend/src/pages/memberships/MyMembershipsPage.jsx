import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api.js';

const STATUS_META = {
  pending: { label: 'Beklemede', className: 'badge badge-warning' },
  active: { label: 'Aktif Üye', className: 'badge badge-success' },
  rejected: { label: 'Reddedildi', className: 'badge badge-danger' },
  inactive: { label: 'Pasif', className: 'badge badge-muted' },
};

export default function MyMembershipsPage() {
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/memberships/me')
      .then((data) => {
        if (active) setMemberships(data.memberships || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Üyelikler yüklenemedi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="container page-content">
      <div className="page-header">
        <div>
          <h2>Üyeliklerim</h2>
          <p className="text-muted">
            Kulüp başvurularınızı, onay durumlarınızı ve katılım tarihlerinizi buradan takip edin.
          </p>
        </div>
        <Link to="/clubs" className="btn btn-primary">
          Kulüplere Göz At
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">Üyelikleriniz yükleniyor...</div>
      ) : memberships.length === 0 ? (
        <div className="card">
          <p className="text-muted">Henüz herhangi bir kulübe başvurmadınız.</p>
          <div className="btn-row">
            <Link to="/clubs" className="btn btn-primary">
              Kulüp Rehberine Git
            </Link>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Kulüp</th>
                  <th>Durum</th>
                  <th>Başvuru Tarihi</th>
                  <th>Katılım Tarihi</th>
                </tr>
              </thead>
              <tbody>
                {memberships.map((m) => {
                  const meta = STATUS_META[m.status] || {
                    label: m.status,
                    className: 'badge',
                  };
                  return (
                    <tr key={m.id}>
                      <td>
                        <strong>{m.clubs?.name || 'Kulüp'}</strong>
                      </td>
                      <td>
                        <span className={meta.className}>{meta.label}</span>
                      </td>
                      <td>
                        {m.applied_at ? new Date(m.applied_at).toLocaleDateString('tr-TR') : '—'}
                      </td>
                      <td>
                        {m.joined_at ? new Date(m.joined_at).toLocaleDateString('tr-TR') : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
