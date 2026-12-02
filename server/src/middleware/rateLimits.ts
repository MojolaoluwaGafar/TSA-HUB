import { rateLimit } from 'express-rate-limit';

// Baseline limit for every /api route. Stricter per-route limits (login, buddy) come with those features.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many requests, slow down a little' } },
});
