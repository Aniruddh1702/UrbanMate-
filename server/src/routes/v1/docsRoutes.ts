import { Router } from 'express';
import { getOpenApiSpec } from '../../controllers/docsController.js';

const router = Router();

router.get('/openapi.yaml', getOpenApiSpec);

export const docsRoutes = router;

