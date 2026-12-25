/**
 * frontend/src/components/TypingIndicator.jsx
 *
 * Smooth animated typing indicator shown while waiting for Gemini's response.
 */

import React from 'react';
import { EzyBotAvatar } from './EzyBotAvatar.jsx';

export function TypingIndicator() {
  return (
    <div className="ezb-msg-row is-assistant" aria-live="polite" aria-label="EzyBot is typing">
      <EzyBotAvatar size={28} variant="message" />
      <div className="ezb-bubble is-assistant ezb-typing">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
