import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}(:\d{2})?$/;

function validateEventPayload(body, { partial = false } = {}) {
  const result = {};

  if (!partial || body?.title !== undefined) {
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    if (title.length < 2 || title.length > 160) {
      return { error: 'Event title must be between 2 and 160 characters' };
    }
    result.title = title;
  }

  if (!partial || body?.event_date !== undefined) {
    const eventDate = typeof body?.event_date === 'string' ? body.event_date.trim() : '';
    if (!DATE_REGEX.test(eventDate)) {
      return { error: 'Event date must be in YYYY-MM-DD format' };
    }
    result.event_date = eventDate;
  }

  if (!partial || body?.event_time !== undefined) {
    const eventTime = typeof body?.event_time === 'string' ? body.event_time.trim() : '';
    if (!TIME_REGEX.test(eventTime)) {
      return { error: 'Event time must be in HH:MM format' };
    }
    result.event_time = eventTime.length === 5 ? `${eventTime}:00` : eventTime;
  }

  if (!partial || body?.location !== undefined) {
    const location = typeof body?.location === 'string' ? body.location.trim() : '';
    if (location.length < 2 || location.length > 200) {
      return { error: 'Event location must be between 2 and 200 characters' };
    }
    result.location = location;
  }

  if (body?.description !== undefined) {
    result.description = typeof body.description === 'string' ? body.description.trim() : null;
  }

  return { data: result };
}

export async function listEvents(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    let query = supabaseAdmin
      .from('events')
      .select('id, club_id, title, event_date, event_time, location, description, created_at, clubs(id, name)')
      .order('event_date', { ascending: true })
      .order('event_time', { ascending: true });

    if (typeof req.query.clubId === 'string' && req.query.clubId.trim()) {
      query = query.eq('club_id', req.query.clubId.trim());
    }

    const { data: events, error } = await query;
    if (error) {
      return res.status(500).json({ error: 'Failed to load events', details: error.message });
    }

    const eventIds = (events || []).map((e) => e.id);
    const regCountByEvent = new Map();
    const myRegByEvent = new Map();

    if (eventIds.length > 0) {
      const { data: regs } = await supabaseAdmin
        .from('event_registrations')
        .select('id, event_id, user_id, status, attended')
        .in('event_id', eventIds);

      for (const r of regs || []) {
        if (r.status === 'registered') {
          regCountByEvent.set(r.event_id, (regCountByEvent.get(r.event_id) || 0) + 1);
        }
        if (r.user_id === req.user.id) {
          myRegByEvent.set(r.event_id, {
            id: r.id,
            status: r.status,
            attended: r.attended,
          });
        }
      }
    }

    const enriched = (events || []).map((ev) => ({
      ...ev,
      registered_count: regCountByEvent.get(ev.id) || 0,
      my_registration: myRegByEvent.get(ev.id) || null,
    }));

    return res.json({ events: enriched });
  } catch (err) {
    return next(err);
  }
}

export async function listBoardEvents(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    if (!req.user.board_club_id) {
      return res.status(403).json({ error: 'No club assigned to this board account' });
    }

    const { data: events, error } = await supabaseAdmin
      .from('events')
      .select('id, club_id, title, event_date, event_time, location, description, created_at, updated_at')
      .eq('club_id', req.user.board_club_id)
      .order('event_date', { ascending: false })
      .order('event_time', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to load club events', details: error.message });
    }

    const eventIds = (events || []).map((e) => e.id);
    const statsMap = new Map();

    if (eventIds.length > 0) {
      const { data: regs } = await supabaseAdmin
        .from('event_registrations')
        .select('event_id, status, attended')
        .in('event_id', eventIds)
        .eq('status', 'registered');

      for (const r of regs || []) {
        const cur = statsMap.get(r.event_id) || { registered: 0, attended: 0 };
        cur.registered += 1;
        if (r.attended) cur.attended += 1;
        statsMap.set(r.event_id, cur);
      }
    }

    const enriched = (events || []).map((ev) => {
      const s = statsMap.get(ev.id) || { registered: 0, attended: 0 };
      return {
        ...ev,
        registered_count: s.registered,
        attended_count: s.attended,
      };
    });

    return res.json({ events: enriched });
  } catch (err) {
    return next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    if (!req.user.board_club_id) {
      return res.status(403).json({ error: 'No club assigned to this board account' });
    }

    const { data: payload, error: valError } = validateEventPayload(req.body);
    if (valError) {
      return res.status(400).json({ error: valError });
    }

    // Direct event creation by club board (no approval workflow or room booking per Scope §4.5)
    const { data: event, error } = await supabaseAdmin
      .from('events')
      .insert({
        club_id: req.user.board_club_id,
        created_by: req.user.id,
        ...payload,
      })
      .select('id, club_id, title, event_date, event_time, location, description, created_at, updated_at')
      .single();

    if (error) {
      return res.status(400).json({ error: 'Failed to create event', details: error.message });
    }

    return res.status(201).json({
      message: 'Event created successfully',
      event: { ...event, registered_count: 0, attended_count: 0 },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { id } = req.params;
    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('events')
      .select('id, club_id')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!req.user.board_club_id || existing.club_id !== req.user.board_club_id) {
      return res.status(403).json({ error: 'Access denied: you can only edit your own club events' });
    }

    const { data: updates, error: valError } = validateEventPayload(req.body, { partial: true });
    if (valError) {
      return res.status(400).json({ error: valError });
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('events')
      .update(updates)
      .eq('id', id)
      .select('id, club_id, title, event_date, event_time, location, description, created_at, updated_at')
      .single();

    if (updateError) {
      return res.status(400).json({ error: 'Failed to update event', details: updateError.message });
    }

    return res.json({ event: updated });
  } catch (err) {
    return next(err);
  }
}
