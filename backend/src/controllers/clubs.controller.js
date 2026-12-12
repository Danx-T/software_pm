import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';

function normalizeActivityAreas(raw) {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  if (typeof raw === 'string') {
    return raw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export async function listClubs(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const includeInactive = req.user?.role === 'staff' && req.query.includeInactive === 'true';

    let query = supabaseAdmin
      .from('clubs')
      .select('id, name, description, activity_areas, is_active, created_at, updated_at')
      .order('name', { ascending: true });

    if (!includeInactive) {
      query = query.eq('is_active', true);
    }

    const { data: clubs, error } = await query;
    if (error) {
      return res.status(500).json({ error: 'Failed to load clubs', details: error.message });
    }

    // Attach assigned board members for each club
    const { data: boardUsers } = await supabaseAdmin
      .from('users')
      .select('id, full_name, email, board_club_id')
      .eq('role', 'board_member')
      .not('board_club_id', 'is', null);

    const boardByClub = new Map();
    for (const member of boardUsers || []) {
      const list = boardByClub.get(member.board_club_id) || [];
      list.push({ id: member.id, full_name: member.full_name, email: member.email });
      boardByClub.set(member.board_club_id, list);
    }

    const enriched = (clubs || []).map((club) => ({
      ...club,
      board_members: boardByClub.get(club.id) || [],
    }));

    return res.json({ clubs: enriched });
  } catch (err) {
    return next(err);
  }
}

export async function getClubById(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { id } = req.params;

    const { data: club, error } = await supabaseAdmin
      .from('clubs')
      .select('id, name, description, activity_areas, is_active, created_at, updated_at')
      .eq('id', id)
      .single();

    if (error || !club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    const [{ data: boardMembers }, { count: activeMemberCount }] = await Promise.all([
      supabaseAdmin
        .from('users')
        .select('id, full_name, email')
        .eq('role', 'board_member')
        .eq('board_club_id', id),
      supabaseAdmin
        .from('memberships')
        .select('*', { count: 'exact', head: true })
        .eq('club_id', id)
        .eq('status', 'active'),
    ]);

    return res.json({
      club: {
        ...club,
        board_members: boardMembers || [],
        active_member_count: activeMemberCount ?? 0,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createClub(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const activityAreas = normalizeActivityAreas(req.body?.activity_areas);

    if (name.length < 2) {
      return res.status(400).json({ error: 'Club name must be at least 2 characters' });
    }

    if (description.length < 5) {
      return res.status(400).json({ error: 'Club description must be at least 5 characters' });
    }

    const { data: club, error } = await supabaseAdmin
      .from('clubs')
      .insert({
        name,
        description,
        activity_areas: activityAreas,
        is_active: true,
        created_by: req.user.id,
      })
      .select('id, name, description, activity_areas, is_active, created_at, updated_at')
      .single();

    if (error) {
      const status = error.code === '23505' ? 409 : 400;
      const msg = error.code === '23505' ? 'A club with this name already exists' : error.message;
      return res.status(status).json({ error: msg });
    }

    return res.status(201).json({ club: { ...club, board_members: [] } });
  } catch (err) {
    return next(err);
  }
}

export async function updateClub(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { id } = req.params;
    const updates = {};

    if (req.body?.name !== undefined) {
      const name = String(req.body.name).trim();
      if (name.length < 2) {
        return res.status(400).json({ error: 'Club name must be at least 2 characters' });
      }
      updates.name = name;
    }

    if (req.body?.description !== undefined) {
      const description = String(req.body.description).trim();
      if (description.length < 5) {
        return res.status(400).json({ error: 'Club description must be at least 5 characters' });
      }
      updates.description = description;
    }

    if (req.body?.activity_areas !== undefined) {
      updates.activity_areas = normalizeActivityAreas(req.body.activity_areas);
    }

    if (req.body?.is_active !== undefined) {
      updates.is_active = Boolean(req.body.is_active);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    const { data: club, error } = await supabaseAdmin
      .from('clubs')
      .update(updates)
      .eq('id', id)
      .select('id, name, description, activity_areas, is_active, created_at, updated_at')
      .single();

    if (error) {
      const status = error.code === '23505' ? 409 : 400;
      return res.status(status).json({ error: error.message });
    }

    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    return res.json({ club });
  } catch (err) {
    return next(err);
  }
}

export async function listAssignableUsers(_req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { data: users, error } = await supabaseAdmin
      .from('users')
      .select('id, full_name, email, role, board_club_id')
      .in('role', ['student', 'board_member'])
      .order('full_name', { ascending: true });

    if (error) {
      return res.status(500).json({ error: 'Failed to load users', details: error.message });
    }

    return res.json({ users: users || [] });
  } catch (err) {
    return next(err);
  }
}

export async function assignBoardMember(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const clubId = req.params.id;
    const userId = typeof req.body?.user_id === 'string' ? req.body.user_id.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (!userId && !email) {
      return res.status(400).json({ error: 'Provide either user_id or email to assign a board member' });
    }

    const { data: club } = await supabaseAdmin
      .from('clubs')
      .select('id, name')
      .eq('id', clubId)
      .single();

    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    let userQuery = supabaseAdmin
      .from('users')
      .select('id, full_name, email, role, board_club_id');

    userQuery = userId ? userQuery.eq('id', userId) : userQuery.eq('email', email);
    const { data: targetUser } = await userQuery.single();

    if (!targetUser) {
      return res.status(404).json({ error: 'Target user not found' });
    }

    if (targetUser.role === 'staff') {
      return res.status(400).json({ error: 'Staff accounts cannot be reassigned as club board members' });
    }

    const { data: updatedUser, error: updateError } = await supabaseAdmin
      .from('users')
      .update({
        role: 'board_member',
        board_club_id: clubId,
      })
      .eq('id', targetUser.id)
      .select('id, full_name, email, role, board_club_id')
      .single();

    if (updateError) {
      return res.status(500).json({ error: 'Failed to assign board member', details: updateError.message });
    }

    return res.json({
      message: `${updatedUser.full_name} assigned as board member of ${club.name}`,
      user: updatedUser,
    });
  } catch (err) {
    return next(err);
  }
}

export async function revokeBoardMember(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { id: clubId, userId } = req.params;

    const { data: targetUser } = await supabaseAdmin
      .from('users')
      .select('id, full_name, email, role, board_club_id')
      .eq('id', userId)
      .single();

    if (!targetUser || targetUser.board_club_id !== clubId) {
      return res.status(404).json({ error: 'Board member assignment not found for this club' });
    }

    const { data: updatedUser, error: updateError } = await supabaseAdmin
      .from('users')
      .update({
        role: 'student',
        board_club_id: null,
      })
      .eq('id', userId)
      .select('id, full_name, email, role, board_club_id')
      .single();

    if (updateError) {
      return res.status(500).json({ error: 'Failed to revoke board member', details: updateError.message });
    }

    return res.json({
      message: `Board permissions revoked for ${updatedUser.full_name}`,
      user: updatedUser,
    });
  } catch (err) {
    return next(err);
  }
}
