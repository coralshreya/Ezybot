/**
 * frontend/src/components/ChatHeader.jsx
 *
 * Top bar of the EzyBot window with avatar, online indicator, language toggle
 * (English / Hindi), Clear Conversation, Minimize, and Close controls.
 */

import React from 'react';
import { EzyBotAvatar } from './EzyBotAvatar.jsx';

export function ChatHeader({
  uiText,
  language,
  onLanguageChange,
  onClear,
  onMinimize,
  onClose,
}) {
  return (
    <header className="ezb-header">
      <div className="ezb-header-brand">
        <EzyBotAvatar size={40} showOnline variant="header" />
        <div className="ezb-header-info">
          <div className="ezb-header-title-row">
            <h2 className="ezb-header-title">EzyBot</h2>
            <span className="ezb-header-tag">AI</span>
          </div>
          <p className="ezb-header-status">
            <span className="ezb-status-dot" aria-hidden="true" />
            <span>
              {uiText.online} • {uiText.subtitle}
            </span>
          </p>
        </div>
      </div>

      <div className="ezb-header-actions">
        {/* Optional quick switch for UI labels & Hindi/English preference */}
        <div className="ezb-lang-toggle" role="group" aria-label="Language preference">
          <button
            type="button"
            className={`ezb-lang-btn ${language === 'en' ? 'is-active' : ''}`}
            onClick={() => onLanguageChange('en')}
            aria-pressed={language === 'en'}
          >
            EN
          </button>
          <button
            type="button"
            className={`ezb-lang-btn ${language === 'hi' ? 'is-active' : ''}`}
            onClick={() => onLanguageChange('hi')}
            aria-pressed={language === 'hi'}
          >
            हिं
          </button>
        </div>

        {/* Clear conversation */}
        <button
          type="button"
          className="ezb-icon-btn"
          onClick={onClear}
          title={uiText.clearTitle}
          aria-label={uiText.clearTitle}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="M19 6l-1 14H6L5 6" />
          </svg>
        </button>

        {/* Minimize */}
        <button
          type="button"
          className="ezb-icon-btn"
          onClick={onMinimize}
          title={uiText.minimizeTitle}
          aria-label={uiText.minimizeTitle}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
          </svg>
        </button>

        {/* Close */}
        <button
          type="button"
          className="ezb-icon-btn"
          onClick={onClose}
          title={uiText.closeTitle}
          aria-label={uiText.closeTitle}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M18 6L6 18" />
            <path d="M6 6l12 12" />
          </svg>
        </button>
      </div>
    </header>
  );
}
