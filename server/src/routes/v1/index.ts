import { Router } from 'express';
import { healthRoutes } from './healthRoutes.js';
import { docsRoutes } from './docsRoutes.js';
import { authRoutes } from './authRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/docs', docsRoutes);
router.use('/auth', authRoutes);

export const v1Router = router;
