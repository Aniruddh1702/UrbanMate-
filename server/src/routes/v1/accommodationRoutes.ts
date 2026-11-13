import { Router } from 'express';
import {
  accommodationFilterQuerySchema,
  compareAccommodationsSchema,
  createAccommodationSchema,
  updateAccommodationSchema,
  UserRole,
} from '@urbanmate/shared';
import { accommodationController } from '../../controllers/accommodationController.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';

const router = Router();

// Public Discovery & Filtering
router.get(
  '/',
  validateRequest({ query: accommodationFilterQuerySchema }),
  accommodationController.search
);

// Comparison Matrix (Side-by-side up to 4 properties)
router.post(
  '/compare',
  validateRequest({ body: compareAccommodationsSchema }),
  accommodationController.compare
);

// Individual Listing Details
router.get('/:id', accommodationController.getById);

// Create New Listing (Authenticated students, providers, admins)
router.post(
  '/',
  authenticate,
  validateRequest({ body: createAccommodationSchema }),
  accommodationController.create
);

// Update Listing (Owner or Admin)
router.patch(
  '/:id',
  authenticate,
  validateRequest({ body: updateAccommodationSchema }),
  accommodationController.update
);

// Remove Listing (Owner or Admin)
router.delete('/:id', authenticate, accommodationController.delete);

// Admin-Only Verification Endpoint
router.post(
  '/:id/verify',
  authenticate,
  requireRoles(UserRole.ADMIN),
  accommodationController.verify
);

export const accommodationRoutes = router;

