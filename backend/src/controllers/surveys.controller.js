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
