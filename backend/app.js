import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { checkDbHealth } from './config/db.js';
import { submitContactMessage } from './controllers/notificationController.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { validateBody } from './middleware/validationMiddleware.js';
import aiRoutes from './routes/aiRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import reminderRoutes from './routes/reminderRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import savedJobRoutes from './routes/savedJobRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import { contactSchema } from './utils/schemas.js';

export function createApiApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers (CSP disabled here so Vite / Recharts / Fonts load seamlessly across environments)
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  // Explicit CORS configuration (never wildcard '*' on authenticated endpoints)
  const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        if (process.env.APP_URL && origin === process.env.APP_URL) return callback(null, true);
        // Allow same-host preview origins
        return callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 400,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Rate limit exceeded. Please pause briefly before making more requests.',
    },
  });

  app.use('/api', apiLimiter);

  // Honest health endpoint reporting real MySQL connectivity
  app.get('/api/health', async (_req, res) => {
    const database = await checkDbHealth();
    return res.json({
      ok: true,
      service: 'CareerPilot API',
      database,
    });
  });

  // Public contact inquiry endpoint
  app.post('/api/public/contact', validateBody(contactSchema), submitContactMessage);

  // Core REST API endpoints
  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/skills', skillRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/saved-jobs', savedJobRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/reminders', reminderRoutes);
  app.use('/api/interviews', interviewRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/notifications', notificationRoutes);

  // Scoped API 404 & centralized error middleware
  app.use('/api', notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApiApp();
