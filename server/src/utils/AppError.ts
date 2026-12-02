/**
 * An error with an HTTP status and a stable machine-readable code.
 * Throw it from any route; the error handler turns it into an ApiErrorBody response.
 */
export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
