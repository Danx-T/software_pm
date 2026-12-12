import { Router } from 'express';
import { requireAuth, requireRole, ROLES } from '../middleware/auth.middleware.js';
import {
  requireValidUuidParam,
  validateClubCreatePayload,
} from '../middleware/validate.middleware.js';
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

// Staff user lookup for board assignment (locked strictly to staff role — AC5 / R-06)
router.get('/staff/users', requireAuth, requireRole(ROLES.STAFF), listAssignableUsers);

// Single club detail (all authenticated roles)
router.get('/:id', requireAuth, requireValidUuidParam('id'), getClubById);

// Staff-only club management & board member assignment (WBS 4.1.1 / AC5)
router.post('/', requireAuth, requireRole(ROLES.STAFF), validateClubCreatePayload, createClub);
router.patch('/:id', requireAuth, requireRole(ROLES.STAFF), requireValidUuidParam('id'), updateClub);
router.post(
  '/:id/board-members',
  requireAuth,
  requireRole(ROLES.STAFF),
  requireValidUuidParam('id'),
  assignBoardMember
);
router.delete(
  '/:id/board-members/:userId',
  requireAuth,
  requireRole(ROLES.STAFF),
  requireValidUuidParam('id', 'userId'),
  revokeBoardMember
);

export default router;
