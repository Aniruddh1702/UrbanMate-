import { Router } from 'express';
import { UserRole } from '@urbanmate/shared';
import { adminController } from '../../controllers/adminController.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';

const router = Router();

// Gated strictly to system administrators
router.use(authenticate, requireRoles(UserRole.ADMIN));

router.get('/metrics', adminController.getMetrics);
router.get('/users', adminController.getUsers);
router.patch('/users/:id/role', adminController.updateRole);
router.patch('/users/:id/status', adminController.updateStatus);

export const adminRoutes = router;

