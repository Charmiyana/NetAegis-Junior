"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sosLimiter = exports.analysisLimiter = exports.authLimiter = exports.generalLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
/**
 * General API rate limiter – 100 requests per 15-minute window.
 */
exports.generalLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please try again after 15 minutes.',
    },
});
/**
 * Auth endpoints rate limiter – 10 requests per 15-minute window.
 */
exports.authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many authentication attempts. Please try again after 15 minutes.',
    },
});
/**
 * AI analysis rate limiter – 20 requests per 15-minute window.
 */
exports.analysisLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Analysis rate limit reached. Please try again shortly.',
    },
});
/**
 * SOS / emergency rate limiter – 5 requests per 5-minute window.
 */
exports.sosLimiter = (0, express_rate_limit_1.default)({
    windowMs: 5 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'SOS rate limit reached. Please wait before sending another SOS.',
    },
});
exports.default = { generalLimiter: exports.generalLimiter, authLimiter: exports.authLimiter, analysisLimiter: exports.analysisLimiter, sosLimiter: exports.sosLimiter };
//# sourceMappingURL=rateLimiter.js.map