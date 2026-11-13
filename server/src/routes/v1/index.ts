import { Router } from 'express';
import { healthRoutes } from './healthRoutes.js';
import { docsRoutes } from './docsRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/docs', docsRoutes);

export const v1Router = router;
