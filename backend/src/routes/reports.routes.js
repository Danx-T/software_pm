import { Router } from 'express';
import { requireAuth, requireRole, ROLES } from '../middleware/auth.middleware.js';
import {
  getClubSummaryReport,
  getStaffOverviewReport,
  exportMembersCsv,
} from '../controllers/reports.controller.js';

const router = Router();

// Club-level live report (board_member: strictly own club; staff: any club via ?clubId=)
router.get(
  '/summary',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER, ROLES.STAFF),
  getClubSummaryReport
);

// Staff-only cross-club campus overview (AC5)
router.get('/overview', requireAuth, requireRole(ROLES.STAFF), getStaffOverviewReport);

// Excel-compatible UTF-8 BOM CSV member list export (board: own club; staff: single or all clubs)
router.get(
  '/members/csv',
  requireAuth,
  requireRole(ROLES.BOARD_MEMBER, ROLES.STAFF),
  exportMembersCsv
);

export default router;
