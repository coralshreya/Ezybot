/**
 * backend/config/env.js
 *
 * Centralizes and validates environment variables for the EzyBot backend.
 *
 * Why this file exists:
 * - Loads `.env` from `backend/.env` first (and falls back to project root `.env`)
 *   so beginners don't get stuck if they place `.env` in either folder.
 * - Keeps `process.env.GEMINI_API_KEY` strictly on the server.
 * - NEVER logs or exposes the actual API key value.
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env first, then root .env (existing variables are not overwritten)
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Removes trailing slashes from a URL so concatenating paths never produces "//".
 */
function normalizeBaseUrl(url, fallback) {
  const value = (url || fallback).trim();
  return value.replace(/\/+$/, '');
}

/**
 * Parses a comma-separated list of allowed CORS origins.
 */
function parseOrigins(rawOrigins) {
  const defaults = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5000',
    'https://www.ezyknotcareers.com',
    'https://ezyknotcareers.com',
    'https://ezybot-b0w7.onrender.com',
  ];

  if (!rawOrigins || !rawOrigins.trim()) {
    return defaults;
  }

  return rawOrigins
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

/**
 * Parses positive integers safely with a fallback default.
 */
function parsePositiveInt(raw, fallback) {
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const env = {
  // Never print this value anywhere in logs or API responses
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim(),

  port: parsePositiveInt(process.env.PORT, 5000),
  nodeEnv: (process.env.NODE_ENV || 'development').trim(),

  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS),

  rateLimitWindowMinutes: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MINUTES, 15),
  rateLimitMaxRequests: parsePositiveInt(process.env.RATE_LIMIT_MAX_REQUESTS, 40),

  ezyknotBaseUrl: normalizeBaseUrl(
    process.env.EZYKNOT_BASE_URL,
    'https://www.ezyknotcareers.com'
  ),

  enableLiveSiteRefresh:
    String(process.env.ENABLE_LIVE_SITE_REFRESH || 'false').toLowerCase() === 'true',
  liveSiteCacheMinutes: parsePositiveInt(process.env.LIVE_SITE_CACHE_MINUTES, 60),
};

/**
 * Returns true when a real-looking Gemini API key is configured.
 * Placeholder values like "your_gemini_api_key_here" are treated as unconfigured.
 */
export function isGeminiConfigured() {
  if (!env.geminiApiKey) return false;
  const lower = env.geminiApiKey.toLowerCase();
  if (lower.includes('your_gemini_api_key') || lower.includes('replace_with')) {
    return false;
  }
  return true;
}
