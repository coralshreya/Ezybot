/**
 * backend/middleware/rateLimiter.js
 *
 * Protects the `/api/chat` endpoint from spam or accidental loops that could
 * exhaust your Gemini API quota.
 */

import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export const chatRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMinutes * 60 * 1000,
  max: env.rateLimitMaxRequests,
  standardHeaders: true, // Sends `RateLimit-*` headers
  legacyHeaders: false,
  message: {
    error:
      'You’ve sent quite a few messages in a short time! Please wait a little while before chatting again, or contact info@ezyknotcareers.com for urgent help.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
});

export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please try again shortly.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
});
