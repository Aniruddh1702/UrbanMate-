import pino from 'pino';
import { env } from '../config/env.js';

let isPinoPrettyAvailable = false;
if (env.NODE_ENV === 'development') {
  try {
    // Only attempt pretty printing if pino-pretty is installed (e.g. non-pruned dev environment)
    import.meta.resolve('pino-pretty');
    isPinoPrettyAvailable = true;
  } catch {
    isPinoPrettyAvailable = false;
  }
}

export const logger = pino({
  level: env.LOG_LEVEL,
  transport:
    env.NODE_ENV === 'development' && isPinoPrettyAvailable
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
});
