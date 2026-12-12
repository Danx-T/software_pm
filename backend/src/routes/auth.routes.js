import { Router } from 'express';
import { requireAuth, requireRole, ROLES } from '../middleware/auth.middleware.js';

const router = Router();

// Authenticated session & role profile check
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// Explicit role guard verification routes (AC5 / R-06)
router.get(
  '/role-check/board',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER, ROLES.STAFF),
  (req, res) => {
    res.json({ ok: true, role: req.user.role, board_club_id: req.user.board_club_id });
  }
);

router.get('/role-check/staff', requireAuth, requireRole(ROLES.STAFF), (req, res) => {
  res.json({ ok: true, role: req.user.role });
});

export default router;
