import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

// Disable Mongoose command buffering so queries fail-fast when offline instead of hanging 10s
mongoose.set('bufferCommands', false);

interface DatabaseHealth {
  status: 'connected' | 'disconnected' | 'connecting' | 'disabled';
}

export const getDatabaseHealth = (): DatabaseHealth => {
  const state = mongoose.connection.readyState;
  switch (state) {
    case 1:
      return { status: 'connected' };
    case 2:
      return { status: 'connecting' };
    default:
      return { status: 'disconnected' };
  }
};

export const connectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  try {
    mongoose.connection.on('connected', () => {
      logger.info('MongoDB Atlas connection established successfully');
    });

    mongoose.connection.on('error', (err) => {
      logger.error({ err }, 'MongoDB connection error occurred');
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB connection lost. Reconnect attempt will follow.');
    });

    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: env.NODE_ENV !== 'production',
    });
  } catch (error) {
    logger.error({ error }, 'Failed to connect to MongoDB Atlas');
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('MongoDB connection closed gracefully');
  }
};

