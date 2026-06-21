/**
 * General API rate limiter – 100 requests per 15-minute window.
 */
export declare const generalLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Auth endpoints rate limiter – 10 requests per 15-minute window.
 */
export declare const authLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * AI analysis rate limiter – 20 requests per 15-minute window.
 */
export declare const analysisLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * SOS / emergency rate limiter – 5 requests per 5-minute window.
 */
export declare const sosLimiter: import("express-rate-limit").RateLimitRequestHandler;
declare const _default: {
    generalLimiter: import("express-rate-limit").RateLimitRequestHandler;
    authLimiter: import("express-rate-limit").RateLimitRequestHandler;
    analysisLimiter: import("express-rate-limit").RateLimitRequestHandler;
    sosLimiter: import("express-rate-limit").RateLimitRequestHandler;
};
export default _default;
//# sourceMappingURL=rateLimiter.d.ts.map