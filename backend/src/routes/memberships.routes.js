import { Router } from 'express';
import {
  requireAuth,
  requireRole,
  requireBoardClubScope,
  ROLES,
} from '../middleware/auth.middleware.js';
import { requireValidUuidParam } from '../middleware/validate.middleware.js';
import {
  applyToClub,
  getMyMemberships,
  listClubMemberships,
  reviewMembership,
  deactivateMembership,
} from '../controllers/memberships.controller.js';

const router = Router();

// Student & board member personal membership actions
router.post('/apply', requireAuth, requireRole(ROLES.STUDENT, ROLES.BOARD_MEMBER), applyToClub);
router.get('/me', requireAuth, getMyMemberships);

// Club board management routes (strictly scoped to board_club_id; staff read-only on list)
router.get(
  '/club/:clubId',
  requireAuth,
  requireValidUuidParam('clubId'),
  requireBoardClubScope((req) => req.params.clubId, { allowStaff: true }),
  listClubMemberships
);

router.patch(
  '/:id/review',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  reviewMembership
);

router.patch(
  '/:id/deactivate',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  deactivateMembership
);

export default router;
