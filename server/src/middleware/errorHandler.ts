import type { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { ZodError, z } from 'zod';
import type { ApiErrorBody } from '@tsa-hub/shared';
import { AppError } from '../utils/AppError.ts';

function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;

  if (err instanceof ZodError) {
    return new AppError(400, 'VALIDATION_ERROR', 'Invalid request', z.flattenError(err));
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.fromEntries(
      Object.entries(err.errors).map(([path, e]) => [path, e.message]),
    );
    return new AppError(400, 'VALIDATION_ERROR', 'Invalid data', details);
  }
  if (err instanceof mongoose.Error.CastError) {
    return new AppError(400, 'INVALID_ID', `Invalid value for ${err.path}`);
  }
  if (isDuplicateKeyError(err)) {
    return new AppError(409, 'DUPLICATE', 'That already exists', {
      fields: Object.keys(err.keyValue ?? {}),
    });
  }
  // Malformed JSON body (thrown by express.json()).
  if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
    return new AppError(400, 'INVALID_JSON', 'Request body is not valid JSON');
  }
  return new AppError(500, 'INTERNAL', 'Something went wrong');
}

function isDuplicateKeyError(
  err: unknown,
): err is { code: 11000; keyValue?: Record<string, unknown> } {
  return typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;
}

// Express 5 forwards rejected promises from async handlers here automatically.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const appError = toAppError(err);
  if (appError.status >= 500) console.error(err);

  const body: ApiErrorBody = {
    error: { code: appError.code, message: appError.message },
  };
  if (appError.details !== undefined) body.error.details = appError.details;
  res.status(appError.status).json(body);
};
