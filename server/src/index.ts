import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { connectDatabase, createTimeSeriesCollection } from './config/database';
import { errorHandler, notFound } from './middleware/errorHandler';
import authRoutes from './routes/auth';
import eventRoutes from './routes/events';
import analyticsRoutes from './routes/analytics';
import dashboardRoutes from './routes/dashboards';
import orgRoutes from './routes/org';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Request ID middleware
app.use((_req, res, next) => {
  res.setHeader('X-Request-ID', crypto.randomUUID());
  next();
});

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/events', eventRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/dashboards', dashboardRoutes);
app.use('/api/org', orgRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

async function start(): Promise<void> {
  await connectDatabase();
  await createTimeSeriesCollection();

  const server = app.listen(PORT, () => {
    console.log(`[Server] Running on port ${PORT}`);
  });

  // Graceful shutdown
  const shutdown = (): void => {
    console.log('[Server] Shutting down...');
    server.close(async () => {
      const mongoose = await import('mongoose');
      await mongoose.default.connection.close();
      console.log('[Server] Shutdown complete');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch((err) => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});
