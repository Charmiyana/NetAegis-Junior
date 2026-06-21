import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectDB } from './config/database.js';
import { env } from './config/environment.js';
import { logger } from './utils/logger.js';
import { generalLimiter, authLimiter, analysisLimiter, sosLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.js';
import threatRoutes from './routes/threats.js';
import alertRoutes from './routes/alerts.js';
import analysisRoutes from './routes/analysis.js';
import chatbotRoutes from './routes/chatbot.js';
import dashboardRoutes from './routes/dashboard.js';
import sosRoutes from './routes/sos.js';
import extensionRoutes from './routes/extension.js';
import learningRoutes from './routes/learning.js';

const app = express();

// Security middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: (origin, callback) => callback(null, true), credentials: true, methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], allowedHeaders: ['Content-Type', 'Authorization'] }));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use('/api/', generalLimiter);
app.use('/api/auth', authLimiter);
app.use('/api/analysis', analysisLimiter);
app.use('/api/sos', sosLimiter);

// Static files
app.use('/uploads', express.static('uploads'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/threats', threatRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/extension', extensionRoutes);
app.use('/api/learning', learningRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0', environment: env.NODE_ENV });
});

// Error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await connectDB();
    app.listen(env.PORT, () => {
      logger.info(`🛡️  NetAegis Junior Server running on port ${env.PORT}`);
      logger.info(`📡 Environment: ${env.NODE_ENV}`);
      logger.info(`🤖 AI Engine: ${env.hasOpenAI ? 'OpenAI' : 'Mock (no API key)'}`);
      logger.info(`📧 Email: ${env.hasEmail ? 'Configured' : 'Mock mode'}`);
      logger.info(`📱 SMS: ${env.hasTwilio ? 'Configured' : 'Mock mode'}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', () => { logger.info('SIGTERM received. Shutting down...'); process.exit(0); });
process.on('SIGINT', () => { logger.info('SIGINT received. Shutting down...'); process.exit(0); });
process.on('unhandledRejection', (reason) => { logger.error('Unhandled Rejection:', reason); });

startServer();

export default app;
