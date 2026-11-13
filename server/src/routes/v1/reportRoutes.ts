import { Router } from 'express';
import {
  createReportSchema,
  reportFilterQuerySchema,
  resolveReportSchema,
  UserRole,
} from '@urbanmate/shared';
import { reportController } from '../../controllers/reportController.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';

const router = Router();

// All reporting operations require authentication
router.use(authenticate);

// Submit new incident report
router.post(
  '/',
  validateRequest({ body: createReportSchema }),
  reportController.create
);

// View single report (Reporter or Moderator/Admin)
router.get('/:id', reportController.getById);

// Moderator Queue: View all reports
router.get(
  '/',
  requireRoles(UserRole.MODERATOR, UserRole.ADMIN),
  validateRequest({ query: reportFilterQuerySchema }),
  reportController.list
);

// Moderator Resolution
router.patch(
  '/:id/resolve',
  requireRoles(UserRole.MODERATOR, UserRole.ADMIN),
  validateRequest({ body: resolveReportSchema }),
  reportController.resolve
);

export const reportRoutes = router;

