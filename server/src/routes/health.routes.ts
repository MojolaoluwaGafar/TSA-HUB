import { Router } from 'express';
import type { HealthResponse } from '@tsa-hub/shared';
import { isDbConnected } from '../config/db.ts';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  const body: HealthResponse = {
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    db: isDbConnected() ? 'connected' : 'disconnected',
  };
  res.json(body);
});
