import mongoose from 'mongoose';
import { env } from './environment';
import { logger } from '../utils/logger';

/** Maximum number of connection retry attempts */
const MAX_RETRIES = 3;

/** Delay in ms between retries (doubles each attempt) */
const BASE_RETRY_DELAY = 3000;

/**
 * Connect to MongoDB with retry logic.
 * Attempts up to {@link MAX_RETRIES} times with exponential back-off.
 */
export async function connectDB(): Promise<void> {
  let attempt = 0;

  while (attempt < MAX_RETRIES) {
    try {
      attempt++;
      logger.info(
        `MongoDB connection attempt ${attempt}/${MAX_RETRIES} → ${env.MONGODB_URI.replace(/\/\/.*@/, '//<credentials>@')}`,
      );

      await mongoose.connect(env.MONGODB_URI, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      logger.info('✅ MongoDB connected successfully');
      return; // success – exit the loop
    } catch (err) {
      const error = err as Error;
      logger.error(`MongoDB connection attempt ${attempt} failed: ${error.message}`);

      if (attempt >= MAX_RETRIES) {
        logger.error('❌ All MongoDB connection attempts exhausted. Exiting.');
        throw error;
      }

      const delay = BASE_RETRY_DELAY * Math.pow(2, attempt - 1);
      logger.warn(`Retrying in ${delay / 1000}s …`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Mongoose connection event handlers                                 */
/* ------------------------------------------------------------------ */

mongoose.connection.on('connected', () => {
  logger.info('Mongoose default connection is open');
});

mongoose.connection.on('error', (err) => {
  logger.error(`Mongoose default connection error: ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('Mongoose default connection disconnected');
});

/* Graceful shutdown helper – called from app.ts */
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    logger.info('Mongoose connection closed through app termination (SIGINT)');
    process.exit(0);
  } catch {
    process.exit(1);
  }
});

export default connectDB;
