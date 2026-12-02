import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { apiLimiter } from './middleware/rateLimits.ts';
import { notFound } from './middleware/notFound.ts';
import { errorHandler } from './middleware/errorHandler.ts';
import { healthRouter } from './routes/health.routes.ts';

export interface AppOptions {
  /** Browser origins allowed to call the API with credentials (cookies). */
  clientOrigins: string[];
  /** Number of reverse proxies in front of the app (see TRUST_PROXY in .env.example). */
  trustProxy?: number;
}

/** Builds the Express app without listening, so tests can drive it with Supertest. */
export function createApp({ clientOrigins, trustProxy = 0 }: AppOptions) {
  const app = express();

  app.set('trust proxy', trustProxy);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cors({ origin: clientOrigins, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  app.use('/api', apiLimiter);
  app.use('/api/health', healthRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
