import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';

const app = createApp();

let server: ReturnType<typeof app.listen> | null = null;

const startServer = async (): Promise<void> => {
  try {
    // Attempt database connection (warns if running without local DB in dev/test)
    try {
      await connectDatabase();
    } catch (dbError) {
      logger.warn(
        { dbError },
        'Initial MongoDB connection failed. Server will continue in degraded mode.'
      );
    }

    server = app.listen(env.PORT, () => {
      logger.info(
        {
          port: env.PORT,
          env: env.NODE_ENV,
          apiPrefix: env.API_PREFIX,
        },
        `UrbanMate API Server started successfully on port ${env.PORT}`
      );
    });
  } catch (error) {
    logger.error({ error }, 'Fatal error during server startup');
    process.exit(1);
  }
};

const gracefulShutdown = async (signal: string): Promise<void> => {
  logger.info({ signal }, 'Graceful shutdown signal received. Closing resources...');

  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed');
      try {
        await disconnectDatabase();
      } catch (err) {
        logger.error({ err }, 'Error during database disconnect');
      }
      process.exit(0);
    });

    // Force exit after 10s if graceful close hangs
    setTimeout(() => {
      logger.error('Forcefully terminating process due to shutdown timeout');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => void gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => void gracefulShutdown('SIGINT'));

void startServer();

