/**
 * frontend/src/services/chatApi.js
 *
 * Handles REST API calls from the React EzyBot widget to the Express backend.
 *
 * Security note:
 * The frontend NEVER talks to Google Gemini directly and NEVER holds an API key.
 * It only sends user messages to `/api/chat` on the EzyBot backend server.
 */

const REQUEST_TIMEOUT_MS = 25000;

/**
 * Joins an optional API base URL with a route path without duplicate slashes.
 */
function buildEndpoint(apiBaseUrl, path) {
  const base = (apiBaseUrl || '').trim().replace(/\/+$/, '');
  return `${base}${path}`;
}

/**
 * Sends a chat message and prior session turns to `POST /api/chat`.
 *
 * @param {Object} params
 * @param {string} params.apiBaseUrl - Empty string for Vite dev proxy, or full backend URL.
 * @param {string} params.message - User's new message.
 * @param {Array<{role: 'user'|'assistant', text: string}>} params.history - Prior messages.
 * @param {'en'|'hi'|'auto'} params.language - Selected language preference.
 * @returns {Promise<{reply: string, sensitiveWarning?: boolean}>}
 */
export async function sendChatMessage({
  apiBaseUrl = '',
  message,
  history = [],
  language = 'en',
}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(buildEndpoint(apiBaseUrl, '/api/chat'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        history: history.slice(-12), // Keep context focused and lightweight
        language,
      }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const serverMessage =
        data?.error ||
        'I ran into a temporary issue. Please try again or contact info@ezyknotcareers.com.';
      throw new Error(serverMessage);
    }

    if (!data || typeof data.reply !== 'string' || !data.reply.trim()) {
      throw new Error('Received an empty response. Please try asking again.');
    }

    return data;
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(
        'The request timed out. Please check your connection and try again.'
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        'Unable to reach the EzyBot server right now. Make sure the backend is running, or contact info@ezyknotcareers.com.'
      );
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
