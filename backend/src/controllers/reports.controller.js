import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';
import { computeSurveySummary } from './surveys.controller.js';
import { buildUtf8BomCsv } from '../utils/csv.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function getClubSummaryReport(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    let clubId = '';
    if (req.user.role === 'board_member') {
      if (!req.user.board_club_id) {
        return res.status(403).json({ error: 'No club assigned to this board account' });
      }
      const requested = typeof req.query.clubId === 'string' ? req.query.clubId.trim() : '';
      if (requested && requested !== req.user.board_club_id) {
        return res.status(403).json({
          error: 'Access denied: board members can only view reports for their own club',
        });
      }
      clubId = req.user.board_club_id;
    } else {
      clubId = typeof req.query.clubId === 'string' ? req.query.clubId.trim() : '';
      if (!UUID_REGEX.test(clubId)) {
        return res.status(400).json({ error: 'Staff requests must specify a valid clubId query parameter' });
      }
    }

    const { data: club, error: clubErr } = await supabaseAdmin
      .from('clubs')
      .select('id, name, description, activity_areas')
      .eq('id', clubId)
      .single();

    if (clubErr || !club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    // Fetch memberships, events, and surveys in parallel
    const [{ data: memberships }, { data: events }, { data: surveys }] = await Promise.all([
      supabaseAdmin
        .from('memberships')
        .select('id, status, applied_at, joined_at, users:user_id(id, full_name, email)')
        .eq('club_id', clubId)
        .order('joined_at', { ascending: false }),
      supabaseAdmin
        .from('events')
        .select('id, title, event_date, event_time, location')
        .eq('club_id', clubId)
        .order('event_date', { ascending: false }),
      supabaseAdmin
        .from('surveys')
        .select('id, club_id, title, description, is_anonymous, status, questions, published_at')
        .eq('club_id', clubId)
        .order('created_at', { ascending: false }),
    ]);

    const memList = memberships || [];
    const activeMembers = memList.filter((m) => m.status === 'active');
    const pendingMembers = memList.filter((m) => m.status === 'pending');
    const inactiveMembers = memList.filter((m) => m.status === 'inactive');

    // Event registrations aggregation
    const eventList = events || [];
    const eventIds = eventList.map((e) => e.id);
    const eventStatsMap = new Map();

    if (eventIds.length > 0) {
      const { data: regs } = await supabaseAdmin
        .from('event_registrations')
        .select('event_id, status, attended')
        .in('event_id', eventIds)
        .eq('status', 'registered');

      for (const r of regs || []) {
        const s = eventStatsMap.get(r.event_id) || { registered: 0, attended: 0 };
        s.registered += 1;
        if (r.attended) s.attended += 1;
        eventStatsMap.set(r.event_id, s);
      }
    }

    let totalEventRegistrations = 0;
    let totalEventAttended = 0;
    const eventSummaries = eventList.map((ev) => {
      const st = eventStatsMap.get(ev.id) || { registered: 0, attended: 0 };
      totalEventRegistrations += st.registered;
      totalEventAttended += st.attended;
      return {
        ...ev,
        registered_count: st.registered,
        attended_count: st.attended,
        attendance_rate:
          st.registered > 0 ? Number(((st.attended / st.registered) * 100).toFixed(1)) : 0,
      };
    });

    // Survey responses aggregation (never pulling PII for anonymous surveys)
    const surveyList = surveys || [];
    const surveyIds = surveyList.map((s) => s.id);
    const responsesBySurvey = new Map();

    if (surveyIds.length > 0) {
      const { data: allResponses } = await supabaseAdmin
        .from('survey_responses')
        .select('id, survey_id, answers, submitted_at')
        .in('survey_id', surveyIds);

      for (const row of allResponses || []) {
        const arr = responsesBySurvey.get(row.survey_id) || [];
        arr.push(row);
        responsesBySurvey.set(row.survey_id, arr);
      }
    }

    let totalSurveyResponses = 0;
    const surveySummaries = surveyList.map((s) => {
      const rows = responsesBySurvey.get(s.id) || [];
      totalSurveyResponses += rows.length;
      const computed = computeSurveySummary(s, rows);
      const ratingQuestions = computed.questions.filter((q) => q.type === 'rating' && q.average !== null);
      const avgRating =
        ratingQuestions.length > 0
          ? Number(
              (
                ratingQuestions.reduce((acc, q) => acc + q.average, 0) / ratingQuestions.length
              ).toFixed(2)
            )
          : null;

      return {
        id: s.id,
        title: s.title,
        status: s.status,
        is_anonymous: s.is_anonymous,
        response_count: rows.length,
        average_rating: avgRating,
        questions: computed.questions,
      };
    });

    return res.json({
      generated_at: new Date().toISOString(),
      club,
      kpis: {
        active_members: activeMembers.length,
        pending_applications: pendingMembers.length,
        inactive_members: inactiveMembers.length,
        total_events: eventList.length,
        total_event_registrations: totalEventRegistrations,
        total_event_attended: totalEventAttended,
        average_attendance_rate:
          totalEventRegistrations > 0
            ? Number(((totalEventAttended / totalEventRegistrations) * 100).toFixed(1))
            : 0,
        total_surveys: surveyList.length,
        total_survey_responses: totalSurveyResponses,
      },
      active_member_roster: activeMembers.map((m) => ({
        id: m.id,
        full_name: m.users?.full_name || '—',
        email: m.users?.email || '—',
        status: m.status,
        joined_at: m.joined_at,
      })),
      events: eventSummaries,
      surveys: surveySummaries,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getStaffOverviewReport(_req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const [
      { data: clubs },
      { data: memberships },
      { data: events },
      { data: registrations },
      { data: surveys },
      { data: responses },
    ] = await Promise.all([
      supabaseAdmin.from('clubs').select('id, name, is_active').order('name', { ascending: true }),
      supabaseAdmin.from('memberships').select('club_id, status'),
      supabaseAdmin.from('events').select('id, club_id'),
      supabaseAdmin.from('event_registrations').select('event_id, status, attended').eq('status', 'registered'),
      supabaseAdmin.from('surveys').select('id, club_id, status'),
      supabaseAdmin.from('survey_responses').select('survey_id'),
    ]);

    const eventToClub = new Map();
    for (const ev of events || []) {
      eventToClub.set(ev.id, ev.club_id);
    }

    const surveyToClub = new Map();
    for (const sv of surveys || []) {
      surveyToClub.set(sv.id, sv.club_id);
    }

    const statsByClub = new Map();
    for (const club of clubs || []) {
      statsByClub.set(club.id, {
        club_id: club.id,
        club_name: club.name,
        is_active: club.is_active,
        active_members: 0,
        pending_applications: 0,
        event_count: 0,
        event_registrations: 0,
        event_attended: 0,
        survey_count: 0,
        survey_responses: 0,
      });
    }

    for (const m of memberships || []) {
      const c = statsByClub.get(m.club_id);
      if (!c) continue;
      if (m.status === 'active') c.active_members += 1;
      if (m.status === 'pending') c.pending_applications += 1;
    }

    for (const ev of events || []) {
      const c = statsByClub.get(ev.club_id);
      if (c) c.event_count += 1;
    }

    for (const reg of registrations || []) {
      const clubId = eventToClub.get(reg.event_id);
      const c = statsByClub.get(clubId);
      if (!c) continue;
      c.event_registrations += 1;
      if (reg.attended) c.event_attended += 1;
    }

    for (const sv of surveys || []) {
      const c = statsByClub.get(sv.club_id);
      if (c) c.survey_count += 1;
    }

    for (const resp of responses || []) {
      const clubId = surveyToClub.get(resp.survey_id);
      const c = statsByClub.get(clubId);
      if (c) c.survey_responses += 1;
    }

    const clubRows = [...statsByClub.values()].map((row) => ({
      ...row,
      attendance_rate:
        row.event_registrations > 0
          ? Number(((row.event_attended / row.event_registrations) * 100).toFixed(1))
          : 0,
    }));

    const totals = clubRows.reduce(
      (acc, row) => ({
        total_clubs: acc.total_clubs + 1,
        active_members: acc.active_members + row.active_members,
        pending_applications: acc.pending_applications + row.pending_applications,
        event_count: acc.event_count + row.event_count,
        event_registrations: acc.event_registrations + row.event_registrations,
        event_attended: acc.event_attended + row.event_attended,
        survey_count: acc.survey_count + row.survey_count,
        survey_responses: acc.survey_responses + row.survey_responses,
      }),
      {
        total_clubs: 0,
        active_members: 0,
        pending_applications: 0,
        event_count: 0,
        event_registrations: 0,
        event_attended: 0,
        survey_count: 0,
        survey_responses: 0,
      }
    );

    return res.json({
      generated_at: new Date().toISOString(),
      totals,
      clubs: clubRows,
    });
  } catch (err) {
    return next(err);
  }
}

const STATUS_TR_LABELS = {
  active: 'Aktif',
  pending: 'Beklemede',
  rejected: 'Reddedildi',
  inactive: 'Pasif',
};

function formatDateTr(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export async function exportMembersCsv(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    let targetClubId = null;

    if (req.user.role === 'board_member') {
      if (!req.user.board_club_id) {
        return res.status(403).json({ error: 'No club assigned to this board account' });
      }
      const requested = typeof req.query.clubId === 'string' ? req.query.clubId.trim() : '';
      if (requested && requested !== req.user.board_club_id) {
        return res.status(403).json({
          error: 'Access denied: board members can only export their own club member list',
        });
      }
      targetClubId = req.user.board_club_id;
    } else if (typeof req.query.clubId === 'string' && req.query.clubId.trim()) {
      const requested = req.query.clubId.trim();
      if (!UUID_REGEX.test(requested)) {
        return res.status(400).json({ error: 'Invalid clubId query parameter' });
      }
      targetClubId = requested;
    }

    const statusParam = typeof req.query.status === 'string' ? req.query.status.trim() : 'active';

    let query = supabaseAdmin
      .from('memberships')
      .select(
        'id, status, applied_at, joined_at, clubs(name), users:user_id(full_name, email)'
      )
      .order('joined_at', { ascending: false });

    if (targetClubId) {
      query = query.eq('club_id', targetClubId);
    }

    if (statusParam !== 'all' && ['active', 'pending', 'rejected', 'inactive'].includes(statusParam)) {
      query = query.eq('status', statusParam);
    }

    const { data: rows, error } = await query;
    if (error) {
      return res.status(500).json({ error: 'Failed to export member list', details: error.message });
    }

    const headers = [
      'Kulüp Adı',
      'Ad Soyad',
      'E-posta',
      'Durum',
      'Başvuru Tarihi',
      'Katılım Tarihi',
    ];

    const csvRows = (rows || []).map((m) => [
      m.clubs?.name || '',
      m.users?.full_name || '',
      m.users?.email || '',
      STATUS_TR_LABELS[m.status] || m.status,
      formatDateTr(m.applied_at),
      formatDateTr(m.joined_at),
    ]);

    const csvString = buildUtf8BomCsv(headers, csvRows);
    const csvBuffer = Buffer.from(csvString, 'utf8');
    const dateSlug = new Date().toISOString().slice(0, 10);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="clubhub-uyeler-${dateSlug}.csv"`
    );
    return res.status(200).send(csvBuffer);
  } catch (err) {
    return next(err);
  }
}
