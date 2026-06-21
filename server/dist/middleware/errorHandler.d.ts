import { Request, Response, NextFunction } from 'express';
/**
 * Structured API error with HTTP status code.
 */
export declare class AppError extends Error {
    statusCode: number;
    isOperational: boolean;
    code?: string;
    constructor(message: string, statusCode: number, code?: string);
}
/**
 * Express error-handling middleware.
 * Handles Mongoose validation / duplicate-key errors, JWT errors,
 * Multer errors, and custom {@link AppError} instances.
 */
export declare function errorHandler(err: Error & {
    statusCode?: number;
    code?: string | number;
    errors?: Record<string, {
        message: string;
    }>;
    keyValue?: Record<string, unknown>;
}, _req: Request, res: Response, _next: NextFunction): void;
export default errorHandler;
//# sourceMappingURL=errorHandler.d.ts.map