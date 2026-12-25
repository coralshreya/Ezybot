/**
 * frontend/src/components/FloatingButton.jsx
 *
 * Fixed bottom-right launcher button for EzyBot.
 * Shows a subtle pulse animation, a small notification indicator before the
 * user opens chat, and cleanly switches to a close (X) icon when open.
 */

import React from 'react';

export function FloatingButton({
  isOpen,
  hasUnread,
  label,
  ariaLabel,
  onClick,
}) {
  return (
    <div className="ezb-launcher-wrap">
      {!isOpen && hasUnread && (
        <button
          type="button"
          className="ezb-launcher-pill"
          onClick={onClick}
          aria-label={ariaLabel}
        >
          {label} ✨
        </button>
      )}

      <button
        type="button"
        className={`ezb-launcher-btn ${isOpen ? 'is-open' : ''}`}
        onClick={onClick}
        aria-label={isOpen ? 'Close EzyBot' : ariaLabel}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6L6 18" />
            <path d="M6 6l12 12" />
          </svg>
        ) : (
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M20 11.5C20 15.6421 16.4183 19 12 19C10.5582 19 9.2054 18.6427 8.03725 18.0175L4 19L5.1257 15.6229C4.41195 14.4148 4 13.0056 4 11.5C4 7.35786 7.58172 4 12 4C16.4183 4 20 7.35786 20 11.5Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="9.2" cy="11.5" r="1.2" fill="#f4a100" />
            <circle cx="12.2" cy="11.5" r="1.2" fill="#f4a100" />
            <circle cx="15.2" cy="11.5" r="1.2" fill="#f4a100" />
          </svg>
        )}

        {!isOpen && hasUnread && <span className="ezb-launcher-dot" aria-hidden="true" />}
      </button>
    </div>
  );
}
