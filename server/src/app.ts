import express, { Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { env } from './config/env.js';
import { v1Router } from './routes/v1/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { AppError } from './utils/errors.js';

export const createApp = (): Express => {
  const app = express();

  // Security HTTP Headers
  app.use(helmet());

  // CORS Configuration
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  // Rate Limiting
  const limiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests from this IP. Please try again later.',
        timestamp: new Date().toISOString(),
      },
    },
  });
  app.use(limiter);

  // Cookie and Body Parsing
  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));

  // Root Welcome / Discovery
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        name: 'UrbanMate API',
        tagline: 'Your buddy in every new city',
        version: '1.0.0',
        documentation: `${env.API_PREFIX}/docs`,
        health: `${env.API_PREFIX}/health`,
      },
    });
  });

  // API v1 Routes
  app.use(env.API_PREFIX, v1Router);

  // 404 Handler
  app.use((_req, _res, next) => {
    next(AppError.notFound('Requested API endpoint does not exist'));
  });

  // Centralized Error Handling
  app.use(errorHandler);

  return app;
};

