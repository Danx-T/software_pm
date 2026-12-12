import React, { useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const STATUS_META = {
  draft: { label: 'Taslak', className: 'badge badge-muted' },
  published: { label: 'Yayında', className: 'badge badge-success' },
  closed: { label: 'Kapalı', className: 'badge badge-warning' },
};

function makeQuestion(type, idx) {
  const base = { id: `q_${Date.now()}_${idx}`, type, prompt: '', required: true };
  if (type === 'mcq') {
    return { ...base, options: ['Seçenek 1', 'Seçenek 2'] };
  }
  if (type === 'rating') {
    return { ...base, min: 1, max: 5 };
  }
  return { ...base, maxLength: 500 };
}

export default function BoardSurveyBuilderPage() {
  const { user } = useAuth();
  const clubId = user?.board_club_id;

  const [surveys, setSurveys] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [questions, setQuestions] = useState([makeQuestion('mcq', 1)]);
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSurveys = useCallback(async () => {
    if (!clubId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest('/surveys/board');
      setSurveys(data.surveys || []);
    } catch (err) {
      setError(err.message || 'Anketler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [clubId]);

  useEffect(() => {
    loadSurveys();
  }, [loadSurveys]);

  const addQuestion = (type) => {
    setQuestions((prev) => [...prev, makeQuestion(type, prev.length + 1)]);
  };

  const updateQuestion = (index, patch) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));
  };

  const removeQuestion = (index) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const updateMcqOption = (qIndex, optIndex, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const nextOpts = [...(q.options || [])];
        nextOpts[optIndex] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const addMcqOption = (qIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex
          ? { ...q, options: [...(q.options || []), `Seçenek ${(q.options?.length || 0) + 1}`] }
          : q
      )
    );
  };

  const removeMcqOption = (qIndex, optIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, options: q.options.filter((_, oi) => oi !== optIndex) } : q
      )
    );
  };

  const handleSaveSurvey = async (publishNow) => {
    setError('');
    setSuccess('');

    if (title.trim().length < 2) {
      setError('Lütfen en az 2 karakterlik bir anket başlığı girin.');
      return;
    }

    if (questions.length === 0) {
      setError('Ankette en az 1 soru bulunmalıdır.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        is_anonymous: isAnonymous,
        publish_now: publishNow,
        questions: questions.map((q, idx) => ({
          id: `q${idx + 1}`,
          type: q.type,
          prompt: q.prompt,
          required: q.required,
          ...(q.type === 'mcq' ? { options: q.options } : {}),
          ...(q.type === 'rating' ? { min: 1, max: 5 } : {}),
          ...(q.type === 'short_text' ? { maxLength: 500 } : {}),
        })),
      };

      const res = await apiRequest('/surveys', { method: 'POST', body: payload });
      setSuccess(
        res.message ||
          (publishNow ? 'Anket oluşturuldu ve yayınlandı.' : 'Anket taslak olarak kaydedildi.')
      );
      setTitle('');
      setDescription('');
      setQuestions([makeQuestion('mcq', 1)]);
      await loadSurveys();
    } catch (err) {
      setError(err.message || 'Anket kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (surveyId) => {
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/surveys/${surveyId}/publish`, { method: 'PATCH' });
      setSuccess('Anket yayınlandı ve öğrencilere açıldı.');
      await loadSurveys();
    } catch (err) {
      setError(err.message || 'Anket yayınlanamadı.');
    }
  };

  const handleClose = async (surveyId) => {
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/surveys/${surveyId}/close`, { method: 'PATCH' });
      setSuccess('Anket yanıtlara kapatıldı.');
      await loadSurveys();
    } catch (err) {
      setError(err.message || 'Anket kapatılamadı.');
    }
  };

  const handleOpenSummary = async (surveyId) => {
    setError('');
    try {
      const data = await apiRequest(`/surveys/${surveyId}/summary`);
      setSummaryData(data);
    } catch (err) {
      setError(err.message || 'Sonuç özeti alınamadı.');
    }
  };

  if (!clubId) {
    return (
      <main className="container page-content">
        <section className="card">
          <h2>Anket Yönetimi</h2>
          <p className="text-muted">Hesabınıza atanmış bir kulüp bulunmuyor.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="container page-content stack-lg">
      <section className="card">
        <h2>Yeni Anket Oluştur</h2>
        <p className="text-muted">
          Çoktan seçmeli, 1–5 puanlama ve kısa metin soruları ekleyerek 5 dakikanın altında anket
          yayınlayın.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="form-stack">
          <label className="form-field">
            <span>Anket Başlığı</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: Atölye Geri Bildirim Anketi"
            />
          </label>

          <label className="form-field">
            <span>Açıklama (İsteğe bağlı)</span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Öğrencilere kısa bir bilgi notu..."
            />
          </label>

          <div className="kvkk-box">
            <strong>Yanıt Gizliliği (KVKK — Öğrenciye Açıkça Gösterilir):</strong>
            <div className="radio-row">
              <label className="checkbox-row">
                <input
                  type="radio"
                  name="anonymity"
                  checked={isAnonymous}
                  onChange={() => setIsAnonymous(true)}
                />
                <span>Anonim Yanıt (öğrenci kimliği sonuçlarda gizlenir)</span>
              </label>
              <label className="checkbox-row">
                <input
                  type="radio"
                  name="anonymity"
                  checked={!isAnonymous}
                  onChange={() => setIsAnonymous(false)}
                />
                <span>Kimlikli Yanıt (öğrenci ad-soyad bilgisiyle ilişkilendirilir)</span>
              </label>
            </div>
          </div>

          <div className="stack-md">
            {questions.map((q, qIdx) => (
              <div key={q.id} className="question-box">
                <div className="question-box-header">
                  <strong>
                    Soru #{qIdx + 1} —{' '}
                    {q.type === 'mcq'
                      ? 'Çoktan Seçmeli'
                      : q.type === 'rating'
                        ? 'Puanlama (1–5)'
                        : 'Kısa Metin'}
                  </strong>
                  <div className="inline-item">
                    <label className="checkbox-row" style={{ fontSize: '0.82rem' }}>
                      <input
                        type="checkbox"
                        checked={q.required}
                        onChange={(e) => updateQuestion(qIdx, { required: e.target.checked })}
                      />
                      <span>Zorunlu</span>
                    </label>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        className="btn-link danger-link"
                        onClick={() => removeQuestion(qIdx)}
                      >
                        Soruyu Sil
                      </button>
                    )}
                  </div>
                </div>

                <label className="form-field">
                  <input
                    type="text"
                    value={q.prompt}
                    onChange={(e) => updateQuestion(qIdx, { prompt: e.target.value })}
                    placeholder="Soru metnini yazın..."
                  />
                </label>

                {q.type === 'mcq' && (
                  <div className="stack-xs">
                    {(q.options || []).map((opt, oIdx) => (
                      <div key={oIdx} className="inline-assign">
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => updateMcqOption(qIdx, oIdx, e.target.value)}
                          placeholder={`Seçenek ${oIdx + 1}`}
                          style={{
                            flex: 1,
                            padding: '0.45rem 0.65rem',
                            border: '1px solid var(--border)',
                            borderRadius: '6px',
                          }}
                        />
                        {q.options.length > 2 && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => removeMcqOption(qIdx, oIdx)}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => addMcqOption(qIdx)}
                    >
                      + Seçenek Ekle
                    </button>
                  </div>
                )}

                {q.type === 'rating' && (
                  <p className="text-muted" style={{ fontSize: '0.84rem' }}>
                    Öğrenciler 1 (En düşük) ile 5 (En yüksek) arasında puan verir.
                  </p>
                )}

                {q.type === 'short_text' && (
                  <p className="text-muted" style={{ fontSize: '0.84rem' }}>
                    Öğrenciler kısa metin cevabı yazar (en fazla 500 karakter).
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="btn-row" style={{ marginTop: 0 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => addQuestion('mcq')}
            >
              + Çoktan Seçmeli
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => addQuestion('rating')}
            >
              + Puanlama (1–5)
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => addQuestion('short_text')}
            >
              + Kısa Metin
            </button>
          </div>

          <div className="btn-row" style={{ marginTop: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={saving}
              onClick={() => handleSaveSurvey(false)}
            >
              Taslak Kaydet
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={saving}
              onClick={() => handleSaveSurvey(true)}
            >
              {saving ? 'Yayınlanıyor...' : 'Anketi Hemen Yayınla'}
            </button>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Kulüp Anketleri ve Sonuç Özetleri</h2>
        {loading ? (
          <p className="text-muted" style={{ marginTop: '0.75rem' }}>
            Yükleniyor...
          </p>
        ) : surveys.length === 0 ? (
          <p className="text-muted" style={{ marginTop: '0.75rem' }}>
            Henüz oluşturulmuş anket yok.
          </p>
        ) : (
          <div className="table-responsive" style={{ marginTop: '1rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Başlık</th>
                  <th>Gizlilik</th>
                  <th>Durum</th>
                  <th>Yanıt</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {surveys.map((s) => {
                  const meta = STATUS_META[s.status] || { label: s.status, className: 'badge' };
                  return (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.title}</strong>
                      </td>
                      <td>
                        <span className="badge">{s.is_anonymous ? 'Anonim' : 'Kimlikli'}</span>
                      </td>
                      <td>
                        <span className={meta.className}>{meta.label}</span>
                      </td>
                      <td>{s.response_count ?? 0}</td>
                      <td>
                        <div className="inline-item">
                          {s.status === 'draft' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handlePublish(s.id)}
                            >
                              Yayınla
                            </button>
                          )}
                          {s.status === 'published' && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleClose(s.id)}
                            >
                              Kapat
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenSummary(s.id)}
                          >
                            Sonuç Özeti
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {summaryData && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="survey-summary-title"
        >
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h2 id="survey-summary-title">{summaryData.survey.title} — Sonuç Özeti</h2>
                <p className="text-muted">
                  Toplam Yanıt: <strong>{summaryData.total_responses}</strong> •{' '}
                  {summaryData.survey.is_anonymous ? 'Anonim Anket' : 'Kimlikli Anket'}
                </p>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setSummaryData(null)}
                aria-label="Kapat"
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              {summaryData.questions.map((q, idx) => (
                <div key={q.id} className="question-box">
                  <strong>
                    {idx + 1}. {q.prompt}
                  </strong>

                  {q.type === 'mcq' && (
                    <div className="stack-xs" style={{ marginTop: '0.4rem' }}>
                      {q.options.map((opt) => (
                        <div key={opt.option}>
                          <div className="bar-label-row">
                            <span>{opt.option}</span>
                            <span>
                              {opt.count} ({opt.percentage}%)
                            </span>
                          </div>
                          <div className="bar-track">
                            <div className="bar-fill" style={{ width: `${opt.percentage}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {q.type === 'rating' && (
                    <div style={{ marginTop: '0.4rem' }}>
                      <p>
                        Ortalama Puan:{' '}
                        <strong>
                          {q.average !== null ? `${q.average} / ${q.max}` : 'Henüz yanıt yok'}
                        </strong>{' '}
                        ({q.answered_count} yanıt)
                      </p>
                      <div className="chip-row">
                        {Object.entries(q.distribution || {}).map(([score, cnt]) => (
                          <span key={score} className="chip">
                            {score}★: {cnt}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {q.type === 'short_text' && (
                    <div style={{ marginTop: '0.4rem' }}>
                      {q.text_responses.length === 0 ? (
                        <p className="text-muted">Henüz metin yanıtı yok.</p>
                      ) : (
                        <ul className="plain-list">
                          {q.text_responses.map((entry, eIdx) => (
                            <li key={eIdx}>
                              {entry.text}
                              {entry.respondent && (
                                <span className="text-muted"> — {entry.respondent.full_name}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSummaryData(null)}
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
