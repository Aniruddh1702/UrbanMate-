import { Router } from 'express';
import {
  createServiceListingSchema,
  serviceFilterQuerySchema,
} from '@urbanmate/shared';
import { serviceController } from '../../controllers/serviceController.js';
import { authenticate } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';

const router = Router();

// Public: Discover nearby student services
router.get(
  '/',
  validateRequest({ query: serviceFilterQuerySchema }),
  serviceController.search
);

// Public: View service details
router.get('/:id', serviceController.getById);

// Authenticated: Create new service listing
router.post(
  '/',
  authenticate,
  validateRequest({ body: createServiceListingSchema }),
  serviceController.create
);

// Authenticated: Update service (Provider owner or Admin)
router.patch('/:id', authenticate, serviceController.update);

// Authenticated: Remove service (Provider owner or Admin)
router.delete('/:id', authenticate, serviceController.delete);

export const serviceRoutes = router;

