import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { env } from '../config/environment';

/**
 * Structured API error with HTTP status code.
 */
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public code?: string;

  constructor(message: string, statusCode: number, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = code;
    Error.captureStackTrace(this, this.constructor);
  }
}

/* ------------------------------------------------------------------ */
/*  Helper: build error response payload                               */
/* ------------------------------------------------------------------ */
interface ErrorPayload {
  success: false;
  message: string;
  errors?: Record<string, string>[];
  code?: string;
  stack?: string;
}

function buildPayload(message: string, extras?: Partial<ErrorPayload>): ErrorPayload {
  const payload: ErrorPayload = { success: false, message, ...extras };
  if (env.isProduction) delete payload.stack;
  return payload;
}

/* ------------------------------------------------------------------ */
/*  Global error-handling middleware                                    */
/* ------------------------------------------------------------------ */

/**
 * Express error-handling middleware.
 * Handles Mongoose validation / duplicate-key errors, JWT errors,
 * Multer errors, and custom {@link AppError} instances.
 */
export function errorHandler(
  err: Error & { statusCode?: number; code?: string | number; errors?: Record<string, { message: string }>; keyValue?: Record<string, unknown> },
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  logger.error(err.stack || err.message);

  /* ---------- Custom AppError ---------- */
  if (err instanceof AppError) {
    res.status(err.statusCode).json(
      buildPayload(err.message, { code: err.code, stack: err.stack }),
    );
    return;
  }

  /* ---------- Mongoose Validation Error ---------- */
  if (err.name === 'ValidationError' && err.errors) {
    const messages = Object.values(err.errors).map((e) => ({
      field: (e as unknown as { path: string }).path || 'unknown',
      message: e.message,
    }));
    res.status(400).json(
      buildPayload('Validation failed', {
        errors: messages as unknown as Record<string, string>[],
        code: 'VALIDATION_ERROR',
        stack: err.stack,
      }),
    );
    return;
  }

  /* ---------- Mongoose Duplicate Key Error ---------- */
  if (err.code === 11000 || err.code === '11000') {
    const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'field';
    res.status(409).json(
      buildPayload(`Duplicate value for '${field}'. This value already exists.`, {
        code: 'DUPLICATE_KEY',
        stack: err.stack,
      }),
    );
    return;
  }

  /* ---------- Mongoose Cast Error ---------- */
  if (err.name === 'CastError') {
    res.status(400).json(
      buildPayload('Invalid resource ID format.', {
        code: 'INVALID_ID',
        stack: err.stack,
      }),
    );
    return;
  }

  /* ---------- JWT Errors ---------- */
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json(
      buildPayload('Invalid token. Please log in again.', {
        code: 'INVALID_TOKEN',
        stack: err.stack,
      }),
    );
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json(
      buildPayload('Token has expired. Please log in again.', {
        code: 'TOKEN_EXPIRED',
        stack: err.stack,
      }),
    );
    return;
  }

  /* ---------- Multer Errors ---------- */
  if (err.name === 'MulterError') {
    const multerErr = err as Error & { code: string };
    let msg = 'File upload error.';
    let status = 400;

    switch (multerErr.code) {
      case 'LIMIT_FILE_SIZE':
        msg = 'File is too large. Please upload a smaller file.';
        status = 413;
        break;
      case 'LIMIT_FILE_COUNT':
        msg = 'Too many files uploaded at once.';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        msg = 'Unexpected file field.';
        break;
      default:
        msg = multerErr.message;
    }

    res.status(status).json(
      buildPayload(msg, { code: 'UPLOAD_ERROR', stack: err.stack }),
    );
    return;
  }

  /* ---------- Fallback ---------- */
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json(
    buildPayload(
      env.isProduction ? 'Internal server error' : err.message || 'Internal server error',
      { stack: err.stack },
    ),
  );
}

export default errorHandler;
