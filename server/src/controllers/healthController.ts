import { Request, Response } from 'express';
import { ApiResponseSuccess, HealthCheckResponse } from '@urbanmate/shared';
import { getDatabaseHealth } from '../config/database.js';

const startTime = Date.now();

export const getHealth = (_req: Request, res: Response): void => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
  const dbHealth = getDatabaseHealth();

  const response: ApiResponseSuccess<HealthCheckResponse> = {
    success: true,
    data: {
      status: dbHealth.status === 'connected' ? 'healthy' : 'degraded',
      uptimeSeconds,
      timestamp: new Date().toISOString(),
      service: 'urbanmate-server',
      version: '1.0.0',
      database: dbHealth,
    },
  };

  res.status(200).json(response);
};

