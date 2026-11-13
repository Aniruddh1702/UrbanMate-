import { Router } from 'express';
import { createCitySchema, UserRole } from '@urbanmate/shared';
import { locationController } from '../../controllers/locationController.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';

const router = Router();

// Public: Get all active cities
router.get('/', locationController.getCities);

// Admin-Only: Register new student city
router.post(
  '/',
  authenticate,
  requireRoles(UserRole.ADMIN),
  validateRequest({ body: createCitySchema }),
  locationController.createCity
);

export const cityRoutes = router;

