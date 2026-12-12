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

async function getLiveRegisteredCount(eventId) {
  const { count } = await supabaseAdmin
    .from('event_registrations')
    .select('*', { count: 'exact', head: true })
    .eq('event_id', eventId)
    .eq('status', 'registered');
  return count ?? 0;
}

export async function registerForEvent(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const eventId = req.params.id;
    const { data: event } = await supabaseAdmin
      .from('events')
      .select('id, title')
      .eq('id', eventId)
      .single();

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const { data: existing } = await supabaseAdmin
      .from('event_registrations')
      .select('id, status')
      .eq('event_id', eventId)
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (existing) {
      if (existing.status === 'registered') {
        return res.status(409).json({ error: 'You are already registered for this event' });
      }

      // Re-register cleanly if previously cancelled
      const { data: reactivated, error: updateError } = await supabaseAdmin
        .from('event_registrations')
        .update({
          status: 'registered',
          attended: false,
          registered_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select('id, event_id, user_id, status, attended, registered_at')
        .single();

      if (updateError) {
        return res.status(500).json({ error: 'Failed to re-register for event' });
      }

      const registeredCount = await getLiveRegisteredCount(eventId);
      return res.status(201).json({
        message: `Registered for ${event.title}`,
        registration: reactivated,
        registered_count: registeredCount,
      });
    }

    const { data: created, error: insertError } = await supabaseAdmin
      .from('event_registrations')
      .insert({
        event_id: eventId,
        user_id: req.user.id,
        status: 'registered',
        attended: false,
      })
      .select('id, event_id, user_id, status, attended, registered_at')
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        return res.status(409).json({ error: 'Duplicate event registration blocked' });
      }
      return res.status(400).json({ error: 'Failed to register for event', details: insertError.message });
    }

    const registeredCount = await getLiveRegisteredCount(eventId);
    return res.status(201).json({
      message: `Registered for ${event.title}`,
      registration: created,
      registered_count: registeredCount,
    });
  } catch (err) {
    return next(err);
  }
}

export async function cancelEventRegistration(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const eventId = req.params.id;
    const { data: existing } = await supabaseAdmin
      .from('event_registrations')
      .select('id, status')
      .eq('event_id', eventId)
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (!existing || existing.status !== 'registered') {
      return res.status(404).json({ error: 'Active registration not found for this event' });
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('event_registrations')
      .update({
        status: 'cancelled',
        attended: false,
      })
      .eq('id', existing.id)
      .select('id, event_id, user_id, status, attended, registered_at, updated_at')
      .single();

    if (updateError) {
      return res.status(500).json({ error: 'Failed to cancel registration', details: updateError.message });
    }

    const registeredCount = await getLiveRegisteredCount(eventId);
    return res.json({
      message: 'Event registration cancelled',
      registration: updated,
      registered_count: registeredCount,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyEventRegistrations(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { data, error } = await supabaseAdmin
      .from('event_registrations')
      .select(
        'id, event_id, status, attended, registered_at, updated_at, events(id, title, event_date, event_time, location, description, clubs(id, name))'
      )
      .eq('user_id', req.user.id)
      .order('registered_at', { ascending: false });

    if (error) {
      return res.status(500).json({
        error: 'Failed to load your event registrations',
        details: error.message,
      });
    }

    return res.json({ registrations: data || [] });
  } catch (err) {
    return next(err);
  }
}

export async function getEventAttendanceList(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const eventId = req.params.id;
    const { data: event, error: evError } = await supabaseAdmin
      .from('events')
      .select('id, club_id, title, event_date, event_time, location')
      .eq('id', eventId)
      .single();

    if (evError || !event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (
      req.user.role === 'board_member' &&
      (!req.user.board_club_id || event.club_id !== req.user.board_club_id)
    ) {
      return res.status(403).json({
        error: 'Access denied: you can only view attendance for your own club events',
      });
    }

    const { data: attendees, error: attError } = await supabaseAdmin
      .from('event_registrations')
      .select('id, user_id, status, attended, registered_at, users:user_id(id, full_name, email)')
      .eq('event_id', eventId)
      .eq('status', 'registered')
      .order('registered_at', { ascending: true });

    if (attError) {
      return res.status(500).json({ error: 'Failed to load attendance sheet', details: attError.message });
    }

    const list = attendees || [];
    const attendedCount = list.filter((a) => a.attended).length;

    return res.json({
      event,
      attendees: list,
      summary: {
        registered_count: list.length,
        attended_count: attendedCount,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function saveEventAttendance(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const eventId = req.params.id;
    const entries = req.body?.entries;

    if (!Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({
        error: 'Provide a non-empty entries array: [{ registration_id, attended }]',
      });
    }

    const { data: event, error: evError } = await supabaseAdmin
      .from('events')
      .select('id, club_id, title')
      .eq('id', eventId)
      .single();

    if (evError || !event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!req.user.board_club_id || event.club_id !== req.user.board_club_id) {
      return res.status(403).json({
        error: 'Access denied: you can only mark attendance for your own club events',
      });
    }

    let updatedCount = 0;

    for (const item of entries) {
      if (!item || typeof item.registration_id !== 'string' || typeof item.attended !== 'boolean') {
        return res.status(400).json({
          error: 'Each attendance entry requires string registration_id and boolean attended',
        });
      }

      const { data: updatedRow, error: updErr } = await supabaseAdmin
        .from('event_registrations')
        .update({ attended: item.attended })
        .eq('id', item.registration_id)
        .eq('event_id', eventId)
        .eq('status', 'registered')
        .select('id')
        .maybeSingle();

      if (updErr) {
        return res.status(500).json({
          error: 'Failed while saving attendance checklist',
          details: updErr.message,
        });
      }

      if (updatedRow) {
        updatedCount += 1;
      }
    }

    const { data: finalRows } = await supabaseAdmin
      .from('event_registrations')
      .select('attended')
      .eq('event_id', eventId)
      .eq('status', 'registered');

    const registeredCount = (finalRows || []).length;
    const attendedCount = (finalRows || []).filter((r) => r.attended).length;

    return res.json({
      message: 'Attendance checklist saved successfully',
      updated_count: updatedCount,
      summary: {
        registered_count: registeredCount,
        attended_count: attendedCount,
      },
    });
  } catch (err) {
    return next(err);
  }
}
