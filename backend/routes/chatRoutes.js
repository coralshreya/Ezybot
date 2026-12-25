/**
 * backend/routes/chatRoutes.js
 *
 * Defines the REST API endpoints for EzyBot:
 * - GET  /api/health             → Server health & configuration status (no secrets!)
 * - GET  /api/knowledge-summary  → Public summary of verified EzyKnot data & links
 * - POST /api/chat               → Sends validated user message + context to Gemini
 */

import { Router } from 'express';
import { env, isGeminiConfigured } from '../config/env.js';
import { chatRateLimiter } from '../middleware/rateLimiter.js';
import { validateChatRequest } from '../middleware/validateChat.js';
import { GeminiServiceError, generateEzyBotReply } from '../services/geminiService.js';
import { getPublicKnowledgeSummary } from '../services/knowledgeRetriever.js';

const router = Router();

/**
 * Health check endpoint for monitoring and frontend readiness checks.
 * Never returns API keys, tokens, or sensitive environment details.
 */
router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'EzyBot Backend API',
    aiConfigured: isGeminiConfigured(),
    model: env.geminiModel,
    timestamp: new Date().toISOString(),
  });
});

/**
 * Public metadata about EzyBot's verified knowledge base.
 */
router.get('/knowledge-summary', (_req, res) => {
  res.json(getPublicKnowledgeSummary());
});

/**
 * Main chat endpoint used by the React EzyBot widget.
 */
router.post('/chat', chatRateLimiter, validateChatRequest, async (req, res) => {
  try {
    const { message, history, preferredLanguage } = req.chatInput;

    const result = await generateEzyBotReply({
      message,
      history,
      preferredLanguage,
    });

    return res.status(200).json({
      reply: result.reply,
      model: result.model,
    });
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }

    console.error('[EzyBot API] Unexpected chat route error:', error?.name || 'Error');
    return res.status(500).json({
      error:
        'Something went wrong on our end. Please try again or contact info@ezyknotcareers.com.',
      code: 'INTERNAL_SERVER_ERROR',
    });
  }
});

export default router;
