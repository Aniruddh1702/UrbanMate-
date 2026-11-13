import { Router } from 'express';
import {
  createTransportRouteSchema,
  transportQuerySchema,
  UserRole,
} from '@urbanmate/shared';
import { transportController } from '../../controllers/transportController.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';

const router = Router();

// Public: Get campus commute options and route details
router.get(
  '/',
  validateRequest({ query: transportQuerySchema }),
  transportController.getGuidance
);

// Admin-Only: Add new verified transport route
router.post(
  '/',
  authenticate,
  requireRoles(UserRole.ADMIN),
  validateRequest({ body: createTransportRouteSchema }),
  transportController.createRoute
);

export const transportRoutes = router;

