/**
 * frontend/src/components/ChatInput.jsx
 *
 * Auto-growing message input with Enter-to-send (Shift+Enter adds a newline),
 * character limit indicator, and an amber send button matching EzyKnot's CTAs.
 */

import React, { useEffect, useRef } from 'react';
import { MAX_INPUT_LENGTH } from '../config/ezybotConfig.js';

export function ChatInput({
  value,
  onChange,
  onSend,
  disabled,
  uiText,
  autoFocus,
}) {
  const textareaRef = useRef(null);

  // Auto-resize the textarea up to max-height (handled by CSS)
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  }, [value]);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!disabled && value.trim()) {
        onSend();
      }
    }
  };

  const remaining = MAX_INPUT_LENGTH - value.length;
  const showCounter = value.length > MAX_INPUT_LENGTH * 0.75;

  return (
    <div className="ezb-composer-wrap">
      <form
        className="ezb-composer"
        onSubmit={(e) => {
          e.preventDefault();
          if (!disabled && value.trim()) onSend();
        }}
      >
        <textarea
          ref={textareaRef}
          className="ezb-textarea"
          rows={1}
          value={value}
          maxLength={MAX_INPUT_LENGTH}
          placeholder={uiText.placeholder}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={uiText.placeholder}
        />
        <button
          type="submit"
          className="ezb-send-btn"
          disabled={disabled || !value.trim()}
          aria-label={uiText.sendLabel}
          title={uiText.sendLabel}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 2L11 13" />
            <path d="M22 2L15 22L11 13L2 9L22 2Z" />
          </svg>
        </button>
      </form>

      <div className="ezb-footer-note">
        <span>{uiText.privacyNote}</span>
        {showCounter && (
          <span
            className={`ezb-char-count ${remaining < 100 ? 'is-near-limit' : ''}`}
          >
            {value.length}/{MAX_INPUT_LENGTH}
          </span>
        )}
      </div>
    </div>
  );
}
