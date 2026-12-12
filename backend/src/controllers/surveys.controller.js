import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';

export const ALLOWED_QUESTION_TYPES = Object.freeze(['mcq', 'rating', 'short_text']);

export function validateAndNormalizeQuestions(rawQuestions) {
  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
    return { error: 'Survey must contain at least 1 question' };
  }

  if (rawQuestions.length > 30) {
    return { error: 'Survey cannot exceed 30 questions' };
  }

  const normalized = [];
  const usedIds = new Set();

  for (let i = 0; i < rawQuestions.length; i += 1) {
    const q = rawQuestions[i] || {};
    const type = typeof q.type === 'string' ? q.type.trim().toLowerCase() : '';
    const prompt = typeof q.prompt === 'string' ? q.prompt.trim() : '';

    if (!ALLOWED_QUESTION_TYPES.includes(type)) {
      return {
        error: `Question #${i + 1}: type must be one of ${ALLOWED_QUESTION_TYPES.join(', ')}`,
      };
    }

    if (prompt.length < 2) {
      return { error: `Question #${i + 1}: prompt must be at least 2 characters` };
    }

    const baseId =
      typeof q.id === 'string' && q.id.trim().length > 0 ? q.id.trim() : `q${i + 1}`;
    const id = usedIds.has(baseId) ? `q${i + 1}_${i}` : baseId;
    usedIds.add(id);

    const required = q.required !== false;

    if (type === 'mcq') {
      const options = Array.isArray(q.options)
        ? [...new Set(q.options.map((opt) => String(opt).trim()).filter(Boolean))]
        : [];
      if (options.length < 2) {
        return {
          error: `Question #${i + 1} (MCQ): provide at least 2 distinct options`,
        };
      }
      normalized.push({ id, type, prompt, required, options });
    } else if (type === 'rating') {
      const min = Number.isInteger(Number(q.min)) ? Number(q.min) : 1;
      const max = Number.isInteger(Number(q.max)) ? Number(q.max) : 5;
      if (min < 1 || max > 10 || min >= max) {
        return {
          error: `Question #${i + 1} (Rating): scale must be valid integers (default 1–5)`,
        };
      }
      normalized.push({ id, type, prompt, required, min, max });
    } else {
      const maxLength = Number.isInteger(Number(q.maxLength)) ? Number(q.maxLength) : 500;
      normalized.push({
        id,
        type,
        prompt,
        required,
        maxLength: Math.min(Math.max(maxLength, 20), 2000),
      });
    }
  }

  return { questions: normalized };
}

export async function createSurvey(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    if (!req.user.board_club_id) {
      return res.status(403).json({ error: 'No club assigned to this board account' });
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : null;
    const isAnonymous = Boolean(req.body?.is_anonymous);
    const publishNow = Boolean(req.body?.publish_now);

    if (title.length < 2 || title.length > 160) {
      return res.status(400).json({ error: 'Survey title must be between 2 and 160 characters' });
    }

    const { questions, error: qError } = validateAndNormalizeQuestions(req.body?.questions);
    if (qError) {
      return res.status(400).json({ error: qError });
    }

    const now = new Date().toISOString();
    const { data: survey, error } = await supabaseAdmin
      .from('surveys')
      .insert({
        club_id: req.user.board_club_id,
        created_by: req.user.id,
        title,
        description,
        is_anonymous: isAnonymous,
        status: publishNow ? 'published' : 'draft',
        questions,
        published_at: publishNow ? now : null,
      })
      .select(
        'id, club_id, title, description, is_anonymous, status, questions, published_at, created_at, updated_at'
      )
      .single();

    if (error) {
      return res.status(400).json({ error: 'Failed to create survey', details: error.message });
    }

    return res.status(201).json({
      message: publishNow ? 'Survey created and published' : 'Survey draft saved',
      survey,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listBoardSurveys(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    if (!req.user.board_club_id) {
      return res.status(403).json({ error: 'No club assigned to this board account' });
    }

    const { data: surveys, error } = await supabaseAdmin
      .from('surveys')
      .select(
        'id, club_id, title, description, is_anonymous, status, questions, published_at, created_at, updated_at'
      )
      .eq('club_id', req.user.board_club_id)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to load surveys', details: error.message });
    }

    const surveyIds = (surveys || []).map((s) => s.id);
    const countsBySurvey = new Map();

    if (surveyIds.length > 0) {
      const { data: responses } = await supabaseAdmin
        .from('survey_responses')
        .select('survey_id')
        .in('survey_id', surveyIds);

      for (const r of responses || []) {
        countsBySurvey.set(r.survey_id, (countsBySurvey.get(r.survey_id) || 0) + 1);
      }
    }

    const enriched = (surveys || []).map((s) => ({
      ...s,
      response_count: countsBySurvey.get(s.id) || 0,
    }));

    return res.json({ surveys: enriched });
  } catch (err) {
    return next(err);
  }
}

export async function updateDraftSurvey(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { id } = req.params;
    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('surveys')
      .select('id, club_id, status')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    if (!req.user.board_club_id || existing.club_id !== req.user.board_club_id) {
      return res.status(403).json({ error: 'Access denied: you can only edit your own club surveys' });
    }

    if (existing.status !== 'draft') {
      return res.status(409).json({ error: 'Only draft surveys can be edited' });
    }

    const updates = {};

    if (req.body?.title !== undefined) {
      const title = String(req.body.title).trim();
      if (title.length < 2 || title.length > 160) {
        return res.status(400).json({ error: 'Survey title must be between 2 and 160 characters' });
      }
      updates.title = title;
    }

    if (req.body?.description !== undefined) {
      updates.description =
        typeof req.body.description === 'string' ? req.body.description.trim() : null;
    }

    if (req.body?.is_anonymous !== undefined) {
      updates.is_anonymous = Boolean(req.body.is_anonymous);
    }

    if (req.body?.questions !== undefined) {
      const { questions, error: qError } = validateAndNormalizeQuestions(req.body.questions);
      if (qError) {
        return res.status(400).json({ error: qError });
      }
      updates.questions = questions;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('surveys')
      .update(updates)
      .eq('id', id)
      .select(
        'id, club_id, title, description, is_anonymous, status, questions, published_at, created_at, updated_at'
      )
      .single();

    if (updateError) {
      return res.status(400).json({ error: 'Failed to update survey', details: updateError.message });
    }

    return res.json({ survey: updated });
  } catch (err) {
    return next(err);
  }
}

export async function publishSurvey(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { id } = req.params;
    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('surveys')
      .select('id, club_id, status, questions')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    if (!req.user.board_club_id || existing.club_id !== req.user.board_club_id) {
      return res.status(403).json({ error: 'Access denied: you can only publish your own club surveys' });
    }

    if (existing.status === 'published') {
      return res.status(409).json({ error: 'Survey is already published' });
    }

    if (existing.status === 'closed') {
      return res.status(409).json({ error: 'Closed surveys cannot be republished' });
    }

    if (!Array.isArray(existing.questions) || existing.questions.length === 0) {
      return res.status(400).json({ error: 'Cannot publish a survey with zero questions' });
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('surveys')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select(
        'id, club_id, title, description, is_anonymous, status, questions, published_at, created_at, updated_at'
      )
      .single();

    if (updateError) {
      return res.status(500).json({ error: 'Failed to publish survey', details: updateError.message });
    }

    return res.json({
      message: 'Survey published successfully',
      survey: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function closeSurvey(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { id } = req.params;
    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('surveys')
      .select('id, club_id, status')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    if (!req.user.board_club_id || existing.club_id !== req.user.board_club_id) {
      return res.status(403).json({ error: 'Access denied: you can only close your own club surveys' });
    }

    if (existing.status === 'closed') {
      return res.status(409).json({ error: 'Survey is already closed' });
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('surveys')
      .update({ status: 'closed' })
      .eq('id', id)
      .select(
        'id, club_id, title, description, is_anonymous, status, questions, published_at, created_at, updated_at'
      )
      .single();

    if (updateError) {
      return res.status(500).json({ error: 'Failed to close survey', details: updateError.message });
    }

    return res.json({
      message: 'Survey closed successfully',
      survey: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listActiveSurveys(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { data: surveys, error } = await supabaseAdmin
      .from('surveys')
      .select(
        'id, club_id, title, description, is_anonymous, status, questions, published_at, clubs(id, name)'
      )
      .eq('status', 'published')
      .order('published_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to load active surveys', details: error.message });
    }

    const { data: userResponses } = await supabaseAdmin
      .from('survey_responses')
      .select('survey_id, submitted_at')
      .eq('user_id', req.user.id);

    const submittedMap = new Map();
    for (const r of userResponses || []) {
      submittedMap.set(r.survey_id, r.submitted_at);
    }

    const enriched = (surveys || []).map((s) => ({
      ...s,
      already_submitted: submittedMap.has(s.id),
      submitted_at: submittedMap.get(s.id) || null,
    }));

    return res.json({ surveys: enriched });
  } catch (err) {
    return next(err);
  }
}

function validateSurveyAnswers(questions, rawAnswers) {
  if (!rawAnswers || typeof rawAnswers !== 'object' || Array.isArray(rawAnswers)) {
    return { error: 'Answers must be an object keyed by question id' };
  }

  const sanitized = {};

  for (const q of questions) {
    const val = rawAnswers[q.id];
    const isEmpty = val === undefined || val === null || String(val).trim() === '';

    if (isEmpty) {
      if (q.required) {
        return { error: `Answer is required for question: "${q.prompt}"` };
      }
      continue;
    }

    if (q.type === 'mcq') {
      const choice = String(val).trim();
      if (!q.options.includes(choice)) {
        return { error: `Invalid option selected for question: "${q.prompt}"` };
      }
      sanitized[q.id] = choice;
    } else if (q.type === 'rating') {
      const num = Number(val);
      const min = q.min ?? 1;
      const max = q.max ?? 5;
      if (!Number.isInteger(num) || num < min || num > max) {
        return { error: `Rating for "${q.prompt}" must be an integer between ${min} and ${max}` };
      }
      sanitized[q.id] = num;
    } else {
      const text = String(val).trim();
      const maxLen = q.maxLength ?? 500;
      if (text.length > maxLen) {
        return { error: `Answer for "${q.prompt}" exceeds ${maxLen} characters` };
      }
      sanitized[q.id] = text;
    }
  }

  return { answers: sanitized };
}

export async function submitSurveyResponse(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const surveyId = req.params.id;
    const { data: survey, error: fetchError } = await supabaseAdmin
      .from('surveys')
      .select('id, club_id, title, is_anonymous, status, questions')
      .eq('id', surveyId)
      .single();

    if (fetchError || !survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    if (survey.status !== 'published') {
      return res.status(409).json({ error: 'This survey is not currently accepting responses' });
    }

    // Server-side single-response check (paired with DB UNIQUE constraint uq_survey_responses_survey_user)
    const { data: existingResponse } = await supabaseAdmin
      .from('survey_responses')
      .select('id')
      .eq('survey_id', surveyId)
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (existingResponse) {
      return res.status(409).json({
        error: 'You have already submitted a response to this survey (one response per student)',
      });
    }

    const { answers, error: ansError } = validateSurveyAnswers(
      survey.questions || [],
      req.body?.answers
    );
    if (ansError) {
      return res.status(400).json({ error: ansError });
    }

    const { data: created, error: insertError } = await supabaseAdmin
      .from('survey_responses')
      .insert({
        survey_id: surveyId,
        user_id: req.user.id,
        answers,
      })
      .select('id, survey_id, submitted_at')
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        return res.status(409).json({
          error: 'Duplicate submission blocked: each student can answer a survey only once',
        });
      }
      return res.status(400).json({ error: 'Failed to submit response', details: insertError.message });
    }

    return res.status(201).json({
      message: 'Survey response submitted successfully',
      response: created,
      is_anonymous: survey.is_anonymous,
    });
  } catch (err) {
    return next(err);
  }
}

export function computeSurveySummary(survey, responses) {
  const totalResponses = responses.length;
  const questions = Array.isArray(survey.questions) ? survey.questions : [];

  const questionSummaries = questions.map((q) => {
    if (q.type === 'mcq') {
      const countsMap = new Map();
      for (const opt of q.options || []) {
        countsMap.set(opt, 0);
      }

      let answeredCount = 0;
      for (const row of responses) {
        const val = row.answers?.[q.id];
        if (val !== undefined && countsMap.has(val)) {
          countsMap.set(val, countsMap.get(val) + 1);
          answeredCount += 1;
        }
      }

      const options = [...countsMap.entries()].map(([option, count]) => ({
        option,
        count,
        percentage: answeredCount > 0 ? Number(((count / answeredCount) * 100).toFixed(1)) : 0,
      }));

      return {
        id: q.id,
        type: q.type,
        prompt: q.prompt,
        answered_count: answeredCount,
        options,
      };
    }

    if (q.type === 'rating') {
      const min = q.min ?? 1;
      const max = q.max ?? 5;
      const distribution = {};
      for (let v = min; v <= max; v += 1) {
        distribution[v] = 0;
      }

      let sum = 0;
      let count = 0;
      for (const row of responses) {
        const raw = row.answers?.[q.id];
        const num = Number(raw);
        if (Number.isInteger(num) && num >= min && num <= max) {
          distribution[num] = (distribution[num] || 0) + 1;
          sum += num;
          count += 1;
        }
      }

      return {
        id: q.id,
        type: q.type,
        prompt: q.prompt,
        min,
        max,
        answered_count: count,
        average: count > 0 ? Number((sum / count).toFixed(2)) : null,
        distribution,
      };
    }

    // short_text (respects survey.is_anonymous strictly for KVKK)
    const entries = [];
    for (const row of responses) {
      const val = row.answers?.[q.id];
      if (typeof val === 'string' && val.trim().length > 0) {
        entries.push({
          text: val.trim(),
          submitted_at: row.submitted_at,
          ...(survey.is_anonymous
            ? {}
            : {
                respondent: row.users
                  ? { full_name: row.users.full_name, email: row.users.email }
                  : null,
              }),
        });
      }
    }

    return {
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      answered_count: entries.length,
      text_responses: entries,
    };
  });

  return {
    survey: {
      id: survey.id,
      club_id: survey.club_id,
      title: survey.title,
      description: survey.description,
      is_anonymous: survey.is_anonymous,
      status: survey.status,
      published_at: survey.published_at,
    },
    total_responses: totalResponses,
    questions: questionSummaries,
  };
}

export async function getSurveySummary(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { id } = req.params;
    const { data: survey, error: fetchError } = await supabaseAdmin
      .from('surveys')
      .select('id, club_id, title, description, is_anonymous, status, questions, published_at')
      .eq('id', id)
      .single();

    if (fetchError || !survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    // Club-level isolation: board_member sees strictly own club; staff can view all clubs
    if (
      req.user.role === 'board_member' &&
      (!req.user.board_club_id || survey.club_id !== req.user.board_club_id)
    ) {
      return res.status(403).json({
        error: 'Access denied: you can only view summaries for your own club surveys',
      });
    }

    // Never query user PII when survey is anonymous (KVKK privacy by design)
    const selectCols = survey.is_anonymous
      ? 'id, answers, submitted_at'
      : 'id, answers, submitted_at, users:user_id(full_name, email)';

    const { data: responses, error: respError } = await supabaseAdmin
      .from('survey_responses')
      .select(selectCols)
      .eq('survey_id', id)
      .order('submitted_at', { ascending: false });

    if (respError) {
      return res.status(500).json({ error: 'Failed to calculate summary', details: respError.message });
    }

    return res.json(computeSurveySummary(survey, responses || []));
  } catch (err) {
    return next(err);
  }
}
