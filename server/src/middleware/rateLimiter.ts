import rateLimit from 'express-rate-limit';

/**
 * General API rate limiter – 100 requests per 15-minute window.
 */
export const generalLimiter = rateLimit({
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
export const authLimiter = rateLimit({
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
export const analysisLimiter = rateLimit({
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
export const sosLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'SOS rate limit reached. Please wait before sending another SOS.',
  },
});

export default { generalLimiter, authLimiter, analysisLimiter, sosLimiter };
