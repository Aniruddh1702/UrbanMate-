import { Router } from 'express';
import { createCollegeSchema, UserRole } from '@urbanmate/shared';
import { locationController } from '../../controllers/locationController.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';

const router = Router();

// Public: Get colleges (optionally filtered by cityId)
router.get('/', locationController.getColleges);

// Admin-Only: Register new college campus
router.post(
  '/',
  authenticate,
  requireRoles(UserRole.ADMIN),
  validateRequest({ body: createCollegeSchema }),
  locationController.createCollege
);

export const collegeRoutes = router;

