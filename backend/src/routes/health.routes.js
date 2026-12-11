import { Router } from 'express';
import { checkSupabaseConnection } from '../config/supabase.js';

const router = Router();

router.get('/', async (_req, res) => {
  const database = await checkSupabaseConnection();
  const isHealthy = database.connected || database.status === 'not_configured';

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    service: 'ClubHub API',
    version: '0.1.0',
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database,
  });
});

export default router;
