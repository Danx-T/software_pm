import { Router } from 'express';
import { requireAuth, requireRole, ROLES } from '../middleware/auth.middleware.js';
import { requireValidUuidParam } from '../middleware/validate.middleware.js';
import {
  listEvents,
  listBoardEvents,
  createEvent,
  updateEvent,
} from '../controllers/events.controller.js';

const router = Router();

// Public-to-authenticated event catalog (WBS 4.3.1)
router.get('/', requireAuth, listEvents);

// Club board direct event management (own club only — no approval workflow per Scope §4.5)
router.get('/board', requireAuth, requireRole(ROLES.BOARD_MEMBER), listBoardEvents);
router.post('/', requireAuth, requireRole(ROLES.BOARD_MEMBER), createEvent);
router.patch(
  '/:id',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  updateEvent
);

export default router;
