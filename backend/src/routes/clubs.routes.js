import { Router } from 'express';
import { requireAuth, requireRole, ROLES } from '../middleware/auth.middleware.js';
import {
  listClubs,
  getClubById,
  createClub,
  updateClub,
  listAssignableUsers,
  assignBoardMember,
  revokeBoardMember,
} from '../controllers/clubs.controller.js';

const router = Router();

// Club directory (all authenticated roles)
router.get('/', requireAuth, listClubs);

// Staff user lookup for board assignment
router.get('/staff/users', requireAuth, requireRole(ROLES.STAFF), listAssignableUsers);

// Single club detail (all authenticated roles)
router.get('/:id', requireAuth, getClubById);

// Staff-only club management & board member assignment (WBS 4.1.1 / AC5)
router.post('/', requireAuth, requireRole(ROLES.STAFF), createClub);
router.patch('/:id', requireAuth, requireRole(ROLES.STAFF), updateClub);
router.post('/:id/board-members', requireAuth, requireRole(ROLES.STAFF), assignBoardMember);
router.delete('/:id/board-members/:userId', requireAuth, requireRole(ROLES.STAFF), revokeBoardMember);

export default router;
