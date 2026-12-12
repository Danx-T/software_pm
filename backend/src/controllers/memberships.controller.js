import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function applyToClub(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const clubId = typeof req.body?.club_id === 'string' ? req.body.club_id.trim() : '';
    if (!UUID_REGEX.test(clubId)) {
      return res.status(400).json({ error: 'Valid club_id is required' });
    }

    const { data: club } = await supabaseAdmin
      .from('clubs')
      .select('id, name, is_active')
      .eq('id', clubId)
      .single();

    if (!club || !club.is_active) {
      return res.status(404).json({ error: 'Active club not found' });
    }

    const { data: membership, error } = await supabaseAdmin
      .from('memberships')
      .insert({
        club_id: clubId,
        user_id: req.user.id,
        status: 'pending',
        applied_at: new Date().toISOString(),
        joined_at: null,
      })
      .select('id, club_id, user_id, status, applied_at, joined_at')
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({
          error: 'You already have a membership record for this club',
        });
      }
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json({
      message: `Application submitted to ${club.name}`,
      membership,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyMemberships(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { data, error } = await supabaseAdmin
      .from('memberships')
      .select('id, club_id, status, applied_at, joined_at, updated_at, clubs(id, name, description, activity_areas)')
      .eq('user_id', req.user.id)
      .order('applied_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to load memberships', details: error.message });
    }

    return res.json({ memberships: data || [] });
  } catch (err) {
    return next(err);
  }
}

export async function listClubMemberships(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { clubId } = req.params;
    const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : '';

    let query = supabaseAdmin
      .from('memberships')
      .select('id, club_id, user_id, status, applied_at, joined_at, reviewed_by, updated_at, users:user_id(id, full_name, email)')
      .eq('club_id', clubId)
      .order('applied_at', { ascending: false });

    if (statusFilter && ['pending', 'active', 'rejected', 'inactive'].includes(statusFilter)) {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;
    if (error) {
      return res.status(500).json({ error: 'Failed to load club members', details: error.message });
    }

    return res.json({ memberships: data || [] });
  } catch (err) {
    return next(err);
  }
}

export async function reviewMembership(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { id } = req.params;
    const decision = typeof req.body?.decision === 'string' ? req.body.decision.trim().toLowerCase() : '';

    if (!['approve', 'reject'].includes(decision)) {
      return res.status(400).json({ error: "Decision must be either 'approve' or 'reject'" });
    }

    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('memberships')
      .select('id, club_id, user_id, status')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({ error: 'Membership application not found' });
    }

    // Strict club-level isolation (AC5 / R-06)
    if (!req.user.board_club_id || existing.club_id !== req.user.board_club_id) {
      return res.status(403).json({
        error: 'Access denied: you can only review applications for your own club',
      });
    }

    const nextStatus = decision === 'approve' ? 'active' : 'rejected';
    const updatePayload = {
      status: nextStatus,
      reviewed_by: req.user.id,
      ...(decision === 'approve' ? { joined_at: new Date().toISOString() } : {}),
    };

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('memberships')
      .update(updatePayload)
      .eq('id', id)
      .select('id, club_id, user_id, status, applied_at, joined_at, reviewed_by, updated_at')
      .single();

    if (updateError) {
      return res.status(500).json({ error: 'Failed to update membership', details: updateError.message });
    }

    return res.json({
      message: decision === 'approve' ? 'Membership approved' : 'Membership rejected',
      membership: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deactivateMembership(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Database service is not configured' });
    }

    const { id } = req.params;

    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('memberships')
      .select('id, club_id, user_id, status')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({ error: 'Membership record not found' });
    }

    // Strict club-level isolation (AC5 / R-06)
    if (!req.user.board_club_id || existing.club_id !== req.user.board_club_id) {
      return res.status(403).json({
        error: 'Access denied: you can only deactivate members of your own club',
      });
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('memberships')
      .update({
        status: 'inactive',
        reviewed_by: req.user.id,
      })
      .eq('id', id)
      .select('id, club_id, user_id, status, applied_at, joined_at, reviewed_by, updated_at')
      .single();

    if (updateError) {
      return res.status(500).json({ error: 'Failed to deactivate member', details: updateError.message });
    }

    return res.json({
      message: 'Member deactivated successfully',
      membership: updated,
    });
  } catch (err) {
    return next(err);
  }
}
