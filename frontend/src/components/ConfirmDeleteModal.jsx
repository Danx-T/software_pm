import React, { useState } from 'react';

export default function ConfirmDeleteModal({ isOpen, onClose, onConfirm, loading }) {
  const [confirmText, setConfirmText] = useState('');

  if (!isOpen) return null;

  const isConfirmed = confirmText.trim() === 'DELETE';

  const handleConfirm = async () => {
    if (!isConfirmed || loading) return;
    await onConfirm();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="del-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="del-title">Hesabı Kalıcı Olarak Sil</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Kapat">
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="alert alert-error" style={{ marginTop: 0 }}>
            Bu işlem geri alınamaz. Ad-soyad, e-posta, kulüp üyelikleriniz, etkinlik kayıtlarınız ve
            anket yanıtlarınız KVKK kapsamında kalıcı olarak silinecektir.
          </div>

          <label className="form-field">
            <span>
              Onaylamak için kutuya <strong>DELETE</strong> yazın:
            </span>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              autoComplete="off"
            />
          </label>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Vazgeç
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirm}
            disabled={!isConfirmed || loading}
          >
            {loading ? 'Siliniyor...' : 'Hesabımı Kalıcı Sil'}
          </button>
        </div>
      </div>
    </div>
  );
}
