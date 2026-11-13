import { Router } from 'express';
import { healthRoutes } from './healthRoutes.js';
import { docsRoutes } from './docsRoutes.js';
import { authRoutes } from './authRoutes.js';
import { studentProfileRoutes } from './studentProfileRoutes.js';
import { cityRoutes } from './cityRoutes.js';
import { collegeRoutes } from './collegeRoutes.js';
import { accommodationRoutes } from './accommodationRoutes.js';
import { serviceRoutes } from './serviceRoutes.js';
import { savedItemRoutes } from './savedItemRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/docs', docsRoutes);
router.use('/auth', authRoutes);
router.use('/profile', studentProfileRoutes);
router.use('/cities', cityRoutes);
router.use('/colleges', collegeRoutes);
router.use('/accommodations', accommodationRoutes);
router.use('/services', serviceRoutes);
router.use('/saved', savedItemRoutes);

export const v1Router = router;
