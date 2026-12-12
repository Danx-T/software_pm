import { supabase, supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';

export const ROLES = Object.freeze({
  STUDENT: 'student',
  BOARD_MEMBER: 'board_member',
  STAFF: 'staff',
});

/**
 * Verifies the Supabase Auth Bearer JWT and loads the user's minimal profile
 * (role, board_club_id, kvkk_consent) from public.users.
 */
export async function requireAuth(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabase || !supabaseAdmin) {
      return res.status(503).json({ error: 'Authentication service is not configured' });
    }

    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ error: 'Authentication token is missing' });
    }

    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData?.user) {
      return res.status(401).json({ error: 'Invalid or expired session token' });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('users')
      .select('id, full_name, email, role, board_club_id, kvkk_consent, kvkk_consent_at, created_at')
      .eq('id', authData.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(401).json({ error: 'User profile not found' });
    }

    req.auth = {
      token,
      userId: authData.user.id,
    };
    req.user = profile;

    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * 3-Role RBAC guard (AC5 / Risk R-06).
 * Blocks unauthorized roles with HTTP 403 Forbidden.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Access denied: insufficient role permissions',
        requiredRoles: allowedRoles,
        currentRole: req.user.role,
      });
    }

    return next();
  };
}

/**
 * Enforces club-level isolation for board_member users:
 * a board member can only access or mutate data belonging to req.user.board_club_id.
 */
export function requireBoardClubScope(resolveClubId, { allowStaff = false } = {}) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      if (allowStaff && req.user.role === ROLES.STAFF) {
        return next();
      }

      if (req.user.role !== ROLES.BOARD_MEMBER) {
        return res.status(403).json({ error: 'Access denied: club board role required' });
      }

      if (!req.user.board_club_id) {
        return res.status(403).json({ error: 'Access denied: no club assigned to this board account' });
      }

      const targetClubId = await resolveClubId(req);
      if (!targetClubId || targetClubId !== req.user.board_club_id) {
        return res.status(403).json({
          error: 'Access denied: board members can only manage their own club',
        });
      }

      return next();
    } catch (err) {
      return next(err);
    }
  };
}
