/**
 * frontend/src/components/ChatMessage.jsx
 *
 * Displays a single user or EzyBot chat bubble with safe formatted content,
 * timestamp, and an optional copy button for assistant replies.
 */

import React, { useState } from 'react';
import { FormattedMessage } from '../utils/formatMessage.jsx';
import { EzyBotAvatar } from './EzyBotAvatar.jsx';

function formatTime(isoString) {
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function ChatMessage({ message, uiText }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS origins; fail silently
    }
  };

  const bubbleClasses = [
    'ezb-bubble',
    isUser ? 'is-user' : 'is-assistant',
    message.isError ? 'is-error' : '',
    message.isWarning ? 'is-warning' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`ezb-msg-row ${isUser ? 'is-user' : 'is-assistant'}`}>
      {!isUser && <EzyBotAvatar size={28} variant="message" />}

      <div className="ezb-msg-col">
        <div className={bubbleClasses}>
          <FormattedMessage text={message.text} />
        </div>

        <div className="ezb-msg-meta">
          {message.timestamp && <span>{formatTime(message.timestamp)}</span>}
          {!isUser && !message.isError && (
            <button
              type="button"
              className="ezb-copy-btn"
              onClick={handleCopy}
              aria-label="Copy message"
            >
              {copied ? uiText.copiedLabel : uiText.copyLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
