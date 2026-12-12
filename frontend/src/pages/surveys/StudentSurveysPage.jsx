import React, { useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../../services/api.js';

export default function StudentSurveysPage() {
  const [surveys, setSurveys] = useState([]);
  const [activeSurvey, setActiveSurvey] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSurveys = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/surveys/active');
      setSurveys(data.surveys || []);
    } catch (err) {
      setError(err.message || 'Aktif anketler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSurveys();
  }, [loadSurveys]);

  const openSurveyForm = (survey) => {
    if (survey.already_submitted) return;
    setError('');
    setSuccess('');
    setAnswers({});
    setActiveSurvey(survey);
  };

  const setAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeSurvey) return;

    setError('');
    setSubmitting(true);
    try {
      await apiRequest(`/surveys/${activeSurvey.id}/responses`, {
        method: 'POST',
        body: { answers },
      });

      setSuccess(`"${activeSurvey.title}" anketine yanıtınız kaydedildi.`);
      setSurveys((prev) =>
        prev.map((s) =>
          s.id === activeSurvey.id
            ? { ...s, already_submitted: true, submitted_at: new Date().toISOString() }
            : s
        )
      );
      setActiveSurvey(null);
      setAnswers({});
    } catch (err) {
      setError(err.message || 'Anket yanıtı gönderilemedi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container page-content">
      <div className="page-header">
        <div>
          <h2>Aktif Anketler</h2>
          <p className="text-muted">
            Kulüplerin yayınladığı anketleri görüntüleyin. Her anket öğrenci başına yalnızca 1 kez
            yanıtlanabilir.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="card">Anketler yükleniyor...</div>
      ) : surveys.length === 0 ? (
        <div className="card text-muted">Şu anda yayında olan aktif anket bulunmuyor.</div>
      ) : (
        <div className="card-grid" style={{ marginTop: '1rem' }}>
          {surveys.map((survey) => (
            <article key={survey.id} className="card club-card">
              <div>
                <div className="card-title-row">
                  <span className="badge">{survey.clubs?.name || 'Kulüp Anketi'}</span>
                  {survey.already_submitted && (
                    <span className="badge badge-success">✓ Yanıtlandı</span>
                  )}
                </div>

                <h3 style={{ marginTop: '0.55rem' }}>{survey.title}</h3>
                {survey.description && (
                  <p className="text-muted" style={{ marginTop: '0.35rem' }}>
                    {survey.description}
                  </p>
                )}

                <div className="info-box" style={{ marginTop: '0.75rem', fontSize: '0.84rem' }}>
                  {survey.is_anonymous ? (
                    <span>
                      <strong>Anonim Yanıt (KVKK):</strong> Yanıtınız kimliğinizle eşleştirilmez ve
                      yönetime isimsiz özetlenir.
                    </span>
                  ) : (
                    <span>
                      <strong>Kimlikli Yanıt (KVKK):</strong> Yanıtınız hesap ad-soyad bilginizle
                      ilişkilendirilir.
                    </span>
                  )}
                </div>
              </div>

              <div className="club-card-footer">
                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  disabled={survey.already_submitted}
                  onClick={() => openSurveyForm(survey)}
                >
                  {survey.already_submitted
                    ? 'Bu Anketi Zaten Yanıtladınız'
                    : `Anketi Doldur (${(survey.questions || []).length} Soru)`}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeSurvey && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fill-survey-title"
        >
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h2 id="fill-survey-title">{activeSurvey.title}</h2>
                <p className="text-muted">{activeSurvey.clubs?.name}</p>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setActiveSurvey(null)}
                aria-label="Kapat"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="info-box">
                {activeSurvey.is_anonymous ? (
                  <strong>🔒 Anonim Yanıt:</strong>
                ) : (
                  <strong>👤 Kimlikli Yanıt:</strong>
                )}{' '}
                {activeSurvey.is_anonymous
                  ? 'Bu ankete verdiğiniz yanıtlar kimliğiniz gizli tutularak değerlendirilir.'
                  : 'Bu ankete verdiğiniz yanıtlar kullanıcı hesabınızla ilişkilendirilir.'}
              </div>

              {(activeSurvey.questions || []).map((q, idx) => (
                <div key={q.id} className="question-box">
                  <strong>
                    {idx + 1}. {q.prompt} {q.required && <span style={{ color: 'var(--danger)' }}>*</span>}
                  </strong>

                  {q.type === 'mcq' && (
                    <div className="radio-row">
                      {(q.options || []).map((opt) => (
                        <label key={opt} className="checkbox-row">
                          <input
                            type="radio"
                            name={`q_${q.id}`}
                            value={opt}
                            checked={answers[q.id] === opt}
                            onChange={() => setAnswer(q.id, opt)}
                            required={q.required}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {q.type === 'rating' && (
                    <div className="rating-row">
                      {Array.from(
                        { length: (q.max ?? 5) - (q.min ?? 1) + 1 },
                        (_, i) => (q.min ?? 1) + i
                      ).map((score) => (
                        <button
                          key={score}
                          type="button"
                          className={`rating-btn ${answers[q.id] === score ? 'selected' : ''}`}
                          onClick={() => setAnswer(q.id, score)}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  )}

                  {q.type === 'short_text' && (
                    <label className="form-field">
                      <textarea
                        rows={2}
                        maxLength={q.maxLength ?? 500}
                        value={answers[q.id] || ''}
                        onChange={(e) => setAnswer(q.id, e.target.value)}
                        placeholder="Yanıtınızı yazın..."
                        required={q.required}
                      />
                    </label>
                  )}
                </div>
              ))}

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveSurvey(null)}
                  disabled={submitting}
                >
                  Vazgeç
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Gönderiliyor...' : 'Yanıtı Gönder (Tek Seferlik)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
