"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
exports.errorHandler = errorHandler;
const logger_1 = require("../utils/logger");
const environment_1 = require("../config/environment");
/**
 * Structured API error with HTTP status code.
 */
class AppError extends Error {
    statusCode;
    isOperational;
    code;
    constructor(message, statusCode, code) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        this.code = code;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
function buildPayload(message, extras) {
    const payload = { success: false, message, ...extras };
    if (environment_1.env.isProduction)
        delete payload.stack;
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
function errorHandler(err, _req, res, _next) {
    logger_1.logger.error(err.stack || err.message);
    /* ---------- Custom AppError ---------- */
    if (err instanceof AppError) {
        res.status(err.statusCode).json(buildPayload(err.message, { code: err.code, stack: err.stack }));
        return;
    }
    /* ---------- Mongoose Validation Error ---------- */
    if (err.name === 'ValidationError' && err.errors) {
        const messages = Object.values(err.errors).map((e) => ({
            field: e.path || 'unknown',
            message: e.message,
        }));
        res.status(400).json(buildPayload('Validation failed', {
            errors: messages,
            code: 'VALIDATION_ERROR',
            stack: err.stack,
        }));
        return;
    }
    /* ---------- Mongoose Duplicate Key Error ---------- */
    if (err.code === 11000 || err.code === '11000') {
        const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'field';
        res.status(409).json(buildPayload(`Duplicate value for '${field}'. This value already exists.`, {
            code: 'DUPLICATE_KEY',
            stack: err.stack,
        }));
        return;
    }
    /* ---------- Mongoose Cast Error ---------- */
    if (err.name === 'CastError') {
        res.status(400).json(buildPayload('Invalid resource ID format.', {
            code: 'INVALID_ID',
            stack: err.stack,
        }));
        return;
    }
    /* ---------- JWT Errors ---------- */
    if (err.name === 'JsonWebTokenError') {
        res.status(401).json(buildPayload('Invalid token. Please log in again.', {
            code: 'INVALID_TOKEN',
            stack: err.stack,
        }));
        return;
    }
    if (err.name === 'TokenExpiredError') {
        res.status(401).json(buildPayload('Token has expired. Please log in again.', {
            code: 'TOKEN_EXPIRED',
            stack: err.stack,
        }));
        return;
    }
    /* ---------- Multer Errors ---------- */
    if (err.name === 'MulterError') {
        const multerErr = err;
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
        res.status(status).json(buildPayload(msg, { code: 'UPLOAD_ERROR', stack: err.stack }));
        return;
    }
    /* ---------- Fallback ---------- */
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json(buildPayload(environment_1.env.isProduction ? 'Internal server error' : err.message || 'Internal server error', { stack: err.stack }));
}
exports.default = errorHandler;
//# sourceMappingURL=errorHandler.js.map