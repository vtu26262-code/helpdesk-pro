import { NextFunction, Request, Response } from 'express';

/**
 * Custom application error carrying HTTP status code and optional validation details.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code?: string;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 500, code?: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

/**
 * Wraps async route handlers and forwards rejected promises to Express error middleware.
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

/**
 * Parses and validates a positive integer route or body ID.
 */
export function parsePositiveInt(value: unknown, fieldName = 'id'): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(`Invalid ${fieldName}: must be a positive integer.`, 400, 'INVALID_ID');
  }
  return parsed;
}

interface PgError extends Error {
  code?: string;
  detail?: string;
  constraint?: string;
}

const isPgError = (err: unknown): err is PgError =>
  typeof err === 'object' && err !== null && 'code' in err;

/**
 * Handles requests to undefined API routes.
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: {
      message: `Route not found: ${req.method} ${req.originalUrl}`,
      code: 'ROUTE_NOT_FOUND',
    },
  });
}

/**
 * Centralized Express error-handling middleware covering AppError, JSON syntax errors, and PostgreSQL errors.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        code: err.code,
        details: err.details,
      },
    });
    return;
  }

  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).json({
      success: false,
      error: {
        message: 'Malformed JSON in request body.',
        code: 'INVALID_JSON',
      },
    });
    return;
  }

  if (isPgError(err)) {
    switch (err.code) {
      case '23505':
        res.status(409).json({
          success: false,
          error: {
            message: 'A record with that unique value already exists.',
            code: 'DUPLICATE_RECORD',
            details: err.detail,
          },
        });
        return;

      case '23503':
        res.status(400).json({
          success: false,
          error: {
            message: 'Referenced record does not exist.',
            code: 'FOREIGN_KEY_VIOLATION',
            details: err.detail,
          },
        });
        return;

      case '23502':
        res.status(400).json({
          success: false,
          error: {
            message: 'Missing required database field.',
            code: 'NOT_NULL_VIOLATION',
            details: err.detail,
          },
        });
        return;

      case '23514':
        res.status(400).json({
          success: false,
          error: {
            message: 'Field value violates allowed constraint.',
            code: 'CHECK_VIOLATION',
            details: err.constraint,
          },
        });
        return;

      case '22P02':
        res.status(400).json({
          success: false,
          error: {
            message: 'Invalid input syntax for database column.',
            code: 'INVALID_TEXT_REPRESENTATION',
          },
        });
        return;

      case 'ECONNREFUSED':
      case 'ENOTFOUND':
      case '3D000':
        res.status(503).json({
          success: false,
          error: {
            message: 'Database service unavailable.',
            code: 'DATABASE_UNAVAILABLE',
          },
        });
        return;

      default:
        break;
    }
  }

  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: {
      message: 'Internal server error.',
      code: 'INTERNAL_SERVER_ERROR',
    },
  });
}
