import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { aiChatRequestSchema } from '@urbanmate/shared';
import { aiController } from '../../controllers/aiController.js';
import { optionalAuth } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';

const router = Router();

// AI Chat rate limiter (120 requests per 10 minutes)
const aiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'You have reached the AI Buddy message limit for this window. Please wait a few minutes.',
      timestamp: new Date().toISOString(),
    },
  },
});

router.post(
  '/chat',
  aiLimiter,
  optionalAuth,
  validateRequest({ body: aiChatRequestSchema }),
  aiController.chat
);

router.post(
  '/chat/stream',
  aiLimiter,
  optionalAuth,
  validateRequest({ body: aiChatRequestSchema }),
  aiController.chatStream
);

router.get('/config', optionalAuth, aiController.getConfig);
router.post('/configure-key', optionalAuth, aiController.configureKey);

export const aiRoutes = router;
