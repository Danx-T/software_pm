import { Router } from 'express';
import { requireAuth, requireRole, ROLES } from '../middleware/auth.middleware.js';
import { requireValidUuidParam } from '../middleware/validate.middleware.js';
import {
  createSurvey,
  listBoardSurveys,
  updateDraftSurvey,
} from '../controllers/surveys.controller.js';

const router = Router();

// Club board survey authoring routes (WBS 4.2.1 — strictly own club)
router.post('/', requireAuth, requireRole(ROLES.BOARD_MEMBER), createSurvey);
router.get('/board', requireAuth, requireRole(ROLES.BOARD_MEMBER), listBoardSurveys);
router.patch(
  '/:id',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER),
  requireValidUuidParam('id'),
  updateDraftSurvey
);

export default router;
