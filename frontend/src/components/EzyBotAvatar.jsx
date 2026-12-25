/**
 * frontend/src/components/EzyBotAvatar.jsx
 *
 * Reusable brand avatar for EzyBot — combines EzyKnot's deep navy & amber
 * palette with a crisp sparkle-bot icon so it feels custom, never generic.
 */

import React from 'react';

export function EzyBotAvatar({ size = 38, showOnline = false, variant = 'header' }) {
  return (
    <div
      className={`ezb-avatar ${variant === 'message' ? 'ezb-avatar-msg' : ''}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <div className="ezb-avatar-circle">
        <svg
          width={Math.round(size * 0.56)}
          height={Math.round(size * 0.56)}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Bot head with friendly rounded geometry */}
          <rect
            x="4"
            y="7"
            width="16"
            height="12"
            rx="5"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="9.5" cy="13" r="1.4" fill="currentColor" />
          <circle cx="14.5" cy="13" r="1.4" fill="currentColor" />
          {/* Sparkle antenna */}
          <path
            d="M12 3V7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="2.6" r="1.3" fill="currentColor" />
          <path
            d="M2.2 12.2H4M20 12.2H21.8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {showOnline && <span className="ezb-online-badge" />}
    </div>
  );
}
