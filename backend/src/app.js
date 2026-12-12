import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import healthRouter from './routes/health.routes.js';
import authRouter from './routes/auth.routes.js';
import clubsRouter from './routes/clubs.routes.js';
import membershipsRouter from './routes/memberships.routes.js';
import surveysRouter from './routes/surveys.routes.js';
import eventsRouter from './routes/events.routes.js';
import reportsRouter from './routes/reports.routes.js';

const app = express();

const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    service: 'ClubHub API',
    version: '0.1.0',
    status: 'running',
  });
});

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/clubs', clubsRouter);
app.use('/api/memberships', membershipsRouter);
app.use('/api/surveys', surveysRouter);
app.use('/api/events', eventsRouter);
app.use('/api/reports', reportsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, _req, res, _next) => {
  console.error('[ClubHub API Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

export default app;
