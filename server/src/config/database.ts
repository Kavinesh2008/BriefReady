import mongoose from 'mongoose';
import { env } from './env';
import { logger } from '../utils/logger';

export type DatabaseStatus = 'connected' | 'connecting' | 'disconnected' | 'disconnecting' | 'unconfigured';

export function getDatabaseStatus(): DatabaseStatus {
  if (!env.mongoUri) {
    return 'unconfigured';
  }

  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'disconnected';
  }
}

export async function connectDatabase(): Promise<boolean> {
  if (!env.mongoUri) {
    logger.warn(
      'MONGODB_URI is not configured. Server will start without a database connection. Set MONGODB_URI in server/.env to connect to MongoDB Atlas.'
    );
    return false;
  }

  mongoose.connection.on('connected', () => {
    logger.info('MongoDB connection established');
  });

  mongoose.connection.on('error', (error: Error) => {
    logger.error('MongoDB connection error', { message: error.message });
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown database error';
    logger.error('Failed to connect to MongoDB. Continuing without active DB connection.', {
      message,
    });
    return false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
