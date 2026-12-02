import type { RequestHandler } from 'express';
import { AppError } from '../utils/AppError.ts';

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(404, 'NOT_FOUND', `Route not found: ${req.method} ${req.originalUrl}`));
};
