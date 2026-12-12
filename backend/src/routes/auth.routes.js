import { Router } from 'express';
import { requireAuth, requireRole, ROLES } from '../middleware/auth.middleware.js';
import {
  getKvkkNotice,
  signup,
  login,
  logout,
  deleteAccount,
} from '../controllers/auth.controller.js';

const router = Router();

// Public auth & KVKK endpoints
router.get('/kvkk-notice', getKvkkNotice);
router.post('/signup', signup);
router.post('/login', login);

// Authenticated session, KVKK self-service deletion & role endpoints
router.post('/logout', requireAuth, logout);
router.delete('/account', requireAuth, deleteAccount);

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
