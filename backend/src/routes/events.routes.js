import { Router } from 'express';
import { requireAuth, requireRole, ROLES } from '../middleware/auth.middleware.js';
import { requireValidUuidParam } from '../middleware/validate.middleware.js';
import {
  listEvents,
  listBoardEvents,
  createEvent,
  updateEvent,
  registerForEvent,
  cancelEventRegistration,
  getMyEventRegistrations,
  getEventAttendanceList,
  saveEventAttendance,
} from '../controllers/events.controller.js';

const router = Router();

// Public-to-authenticated event catalog & personal registrations (WBS 4.3.1 / AC3)
router.get('/', requireAuth, listEvents);
router.get('/my-registrations', requireAuth, getMyEventRegistrations);

// One-click registration & cancellation with live attendee count + duplicate guard
router.post(
  '/:id/register',
  requireAuth,
  requireRole(ROLES.STUDENT, ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  registerForEvent
);
router.delete(
  '/:id/register',
  requireAuth,
  requireRole(ROLES.STUDENT, ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  cancelEventRegistration
);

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

// Event attendance checklist (board own club; staff read-only on GET)
router.get(
  '/:id/attendance',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER, ROLES.STAFF),
  requireValidUuidParam('id'),
  getEventAttendanceList
);
router.patch(
  '/:id/attendance',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  saveEventAttendance
);

export default router;
