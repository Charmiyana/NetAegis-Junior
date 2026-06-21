import winston from 'winston';
/**
 * Application-wide Winston logger.
 *
 * Transports:
 * - Console  – colour-coded, always enabled.
 * - File     – `logs/error.log` (errors only).
 * - File     – `logs/combined.log` (all levels).
 */
export declare const logger: winston.Logger;
export default logger;
//# sourceMappingURL=logger.d.ts.map