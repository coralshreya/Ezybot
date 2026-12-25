/**
 * backend/middleware/validateChat.js
 *
 * Validates and sanitizes incoming chat requests before they reach Gemini.
 *
 * Why this matters:
 * - Prevents huge payloads from inflating token cost.
 * - Ensures conversation history only contains valid `{ role, text }` turns.
 * - Detects messages that look like someone is accidentally pasting an OTP or
 *   password and immediately returns a friendly privacy warning WITHOUT ever
 *   forwarding or storing that sensitive text.
 */

import { env } from '../config/env.js';

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_ITEMS = 14;
const MAX_HISTORY_TEXT_LENGTH = 2000;

const ALLOWED_ROLES = new Set(['user', 'assistant']);
const ALLOWED_LANGUAGES = new Set(['auto', 'en', 'hi']);

/**
 * Checks whether a message looks like a user trying to share an OTP or password.
 * Intentionally conservative so normal questions like "How does OTP verification work?"
 * or "I forgot my password" are NEVER blocked.
 */
function looksLikeSensitiveCredential(text) {
  // Pattern 1: "my otp is 123456" / "otp: 482910" / "otp = 1234"
  const sharingOtp = /\b(?:my\s+)?otp\s*(?:is|:|=|-)\s*\d{4,8}\b/i.test(text);
  // Pattern 2: "my password is xyz" / "password: xyz"
  const sharingPassword = /\b(?:my\s+)?(?:password|passcode|pin)\s*(?:is|:|=)\s*\S{3,}/i.test(text);
  return sharingOtp || sharingPassword;
}

export function validateChatRequest(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      error: 'Invalid request body. Expected a JSON object with a "message" field.',
      code: 'INVALID_BODY',
    });
  }

  const rawMessage = body.message;
  if (typeof rawMessage !== 'string') {
    return res.status(400).json({
      error: 'Please enter a valid text message.',
      code: 'INVALID_MESSAGE',
    });
  }

  // Strip null bytes and trim outer whitespace
  const message = rawMessage.replace(/\0/g, '').trim();

  if (!message) {
    return res.status(400).json({
      error: 'Message cannot be empty.',
      code: 'EMPTY_MESSAGE',
    });
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: `Please keep your message under ${MAX_MESSAGE_LENGTH} characters.`,
      code: 'MESSAGE_TOO_LONG',
    });
  }

  // Protect student privacy: never forward pasted OTPs or passwords to an AI model
  if (looksLikeSensitiveCredential(message)) {
    return res.status(200).json({
      reply:
        `🔒 **For your safety, please don’t share OTPs, passwords, or PINs in chat!** I never ask for or store login credentials.\n\nPlease enter your OTP or password only on the official [EzyKnot Login](${env.ezyknotBaseUrl}/login) or [Registration](${env.ezyknotBaseUrl}/register) page. If you’re having trouble signing in, contact our support team at [info@ezyknotcareers.com](mailto:info@ezyknotcareers.com) or [+91 6200453132](tel:+916200453132).`,
      sensitiveWarning: true,
    });
  }

  // Sanitize optional conversation history
  const sanitizedHistory = [];
  if (Array.isArray(body.history)) {
    // Keep only the most recent turns so context stays relevant and bounded
    const recentTurns = body.history.slice(-MAX_HISTORY_ITEMS);

    for (const turn of recentTurns) {
      if (!turn || typeof turn !== 'object') continue;
      if (!ALLOWED_ROLES.has(turn.role)) continue;
      if (typeof turn.text !== 'string') continue;

      const cleanText = turn.text.replace(/\0/g, '').trim();
      if (!cleanText) continue;

      sanitizedHistory.push({
        role: turn.role,
        text: cleanText.slice(0, MAX_HISTORY_TEXT_LENGTH),
      });
    }
  }

  // Sanitize optional UI language preference
  const preferredLanguage =
    typeof body.language === 'string' && ALLOWED_LANGUAGES.has(body.language)
      ? body.language
      : 'auto';

  // Attach sanitized values for the route handler
  req.chatInput = {
    message,
    history: sanitizedHistory,
    preferredLanguage,
  };

  next();
}
