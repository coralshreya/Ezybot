/**
 * backend/server.js
 *
 * Entry point for the EzyBot Express.js backend server.
 *
 * How frontend and backend communicate:
 * 1. The React EzyBot widget sends `POST /api/chat` with `{ message, history, language }`.
 * 2. Express applies security headers (helmet), CORS allowlist checks, rate limiting,
 *    and strict input validation.
 * 3. `geminiService.js` adds the verified EzyKnot knowledge base + system prompt and
 *    securely calls the Google Gemini API using `process.env.GEMINI_API_KEY`.
 * 4. The AI reply is returned as JSON `{ reply }` back to the browser widget.
 */

import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { env, isGeminiConfigured } from './config/env.js';
import { generalRateLimiter } from './middleware/rateLimiter.js';
import chatRoutes from './routes/chatRoutes.js';

const app = express();

// Trust the first reverse proxy (Render, Railway, Vercel, Nginx) so rate limiting
// sees the real client IP address instead of the proxy's IP.
app.set('trust proxy', 1);

// Secure HTTP response headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allows embedded widget on EzyKnot domain
  })
);

// Strict CORS configuration allowing only configured origins
app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server requests (curl, health checks) with no Origin header
      if (!origin) return callback(null, true);

      const normalized = origin.replace(/\/+$/, '');
      if (env.allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }

      return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    credentials: false,
  })
);

// Limit JSON payload size to prevent abuse
app.use(express.json({ limit: '64kb' }));

// General light rate limiter across all routes
app.use('/api', generalRateLimiter);

// API routes
app.use('/api', chatRoutes);

// Helpful root endpoint
app.get('/', (_req, res) => {
  res.json({
    name: 'EzyBot API — EzyKnot Careers',
    status: 'running',
    endpoints: {
      health: '/api/health',
      knowledgeSummary: '/api/knowledge-summary',
      chat: 'POST /api/chat',
    },
  });
});

// 404 handler for unknown routes
app.use((_req, res) => {
  res.status(404).json({
    error: 'Route not found.',
    code: 'NOT_FOUND',
  });
});

// Centralized error handler (handles malformed JSON, CORS rejections, etc.)
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Malformed JSON in request body.',
      code: 'INVALID_JSON',
    });
  }

  if (err?.message && err.message.includes('CORS')) {
    return res.status(403).json({
      error: 'This website origin is not authorized to access EzyBot API.',
      code: 'CORS_FORBIDDEN',
    });
  }

  console.error('[EzyBot Server] Unhandled error:', err?.name || 'Error');
  return res.status(500).json({
    error: 'Unexpected server error.',
    code: 'INTERNAL_SERVER_ERROR',
  });
});

// Export app for testing and start listening when executed directly
const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  // Bind to 0.0.0.0 so cloud hosts like Render detect the listening port reliably
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`✅ EzyBot backend running on port ${env.port}`);
    console.log(`   Gemini model: ${env.geminiModel}`);
    console.log(
      `   GEMINI_API_KEY configured: ${isGeminiConfigured() ? 'YES' : 'NO (add it to backend/.env)'}`
    );
    console.log(`   Allowed origins: ${env.allowedOrigins.join(', ')}`);
  });
}

export default app;
