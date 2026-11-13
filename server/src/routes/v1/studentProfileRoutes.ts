import { Router } from 'express';
import {
  createStudentProfileSchema,
  updateStudentProfileSchema,
} from '@urbanmate/shared';
import { studentProfileController } from '../../controllers/studentProfileController.js';
import { authenticate } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';

const router = Router();

// All profile endpoints require authenticated user session
router.use(authenticate);

router.get('/', studentProfileController.getProfile);

router.post(
  '/',
  validateRequest({ body: createStudentProfileSchema }),
  studentProfileController.createProfile
);

router.patch(
  '/',
  validateRequest({ body: updateStudentProfileSchema }),
  studentProfileController.updateProfile
);

export const studentProfileRoutes = router;

