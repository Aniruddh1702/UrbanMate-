import { Router } from 'express';
import { saveItemSchema } from '@urbanmate/shared';
import { savedItemController } from '../../controllers/savedItemController.js';
import { authenticate } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';

const router = Router();

// All saved item routes require authentication
router.use(authenticate);

router.get('/', savedItemController.getSaved);

router.post(
  '/',
  validateRequest({ body: saveItemSchema }),
  savedItemController.save
);

router.delete('/:itemType/:itemId', savedItemController.remove);

export const savedItemRoutes = router;

