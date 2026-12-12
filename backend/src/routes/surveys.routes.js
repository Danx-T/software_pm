import { Router } from 'express';
import { requireAuth, requireRole, ROLES } from '../middleware/auth.middleware.js';
import { requireValidUuidParam } from '../middleware/validate.middleware.js';
import {
  createSurvey,
  listBoardSurveys,
  updateDraftSurvey,
  publishSurvey,
  closeSurvey,
  listActiveSurveys,
  submitSurveyResponse,
  getSurveySummary,
} from '../controllers/surveys.controller.js';

const router = Router();

// Student & board active survey listing + one-time response submission (WBS 4.2.1)
router.get('/active', requireAuth, listActiveSurveys);
router.post(
  '/:id/responses',
  requireAuth,
  requireRole(ROLES.STUDENT, ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  submitSurveyResponse
);

// Board (own club) & Staff (all clubs) summary calculation endpoint
router.get(
  '/:id/summary',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER, ROLES.STAFF),
  requireValidUuidParam('id'),
  getSurveySummary
);

// Club board survey authoring & publish workflow (strictly own club)
router.post('/', requireAuth, requireRole(ROLES.BOARD_MEMBER), createSurvey);
router.get('/board', requireAuth, requireRole(ROLES.BOARD_MEMBER), listBoardSurveys);
router.patch(
  '/:id',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  updateDraftSurvey
);
router.patch(
  '/:id/publish',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  publishSurvey
);
router.patch(
  '/:id/close',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  closeSurvey
);

export default router;
