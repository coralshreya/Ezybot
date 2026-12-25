/**
 * frontend/src/components/EzyBotWidget.jsx
 *
 * Main reusable EzyBot widget container.
 * Manages:
 * - Open / minimized / closed states
 * - Session-scoped chat history (saved in `sessionStorage` so refreshing pages
 *   during a visit keeps context — never stores anything sensitive long-term)
 * - Welcome message & clickable quick suggestions
 * - English / Hindi language toggle
 * - Calling the backend `/api/chat` endpoint with graceful error handling
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_API_BASE_URL,
  EZYBOT_QUICK_QUESTIONS,
  EZYBOT_UI_TEXT,
  EZYBOT_WELCOME_MESSAGE,
  EZYKNOT_LOGO_URL,
  SESSION_STORAGE_KEY,
} from '../config/ezybotConfig.js';
import { sendChatMessage } from '../services/chatApi.js';
import { ChatHeader } from './ChatHeader.jsx';
import { ChatInput } from './ChatInput.jsx';
import { ChatMessage } from './ChatMessage.jsx';
import { FloatingButton } from './FloatingButton.jsx';
import { QuickSuggestions } from './QuickSuggestions.jsx';
import { TypingIndicator } from './TypingIndicator.jsx';

function makeWelcomeMessage(language = 'en') {
  return {
    id: `welcome-${Date.now()}`,
    role: 'assistant',
    text: EZYBOT_WELCOME_MESSAGE[language] || EZYBOT_WELCOME_MESSAGE.en,
    isWelcome: true,
    timestamp: new Date().toISOString(),
  };
}

function loadSavedSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.messages) && parsed.messages.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore storage errors (private browsing, blocked storage)
  }
  return null;
}

export function EzyBotWidget({ apiBaseUrl = DEFAULT_API_BASE_URL, defaultOpen = false }) {
  const saved = useRef(loadSavedSession());

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [hasUnread, setHasUnread] = useState(!defaultOpen);
  const [language, setLanguage] = useState(saved.current?.language === 'hi' ? 'hi' : 'en');
  const [messages, setMessages] = useState(
    saved.current?.messages || [makeWelcomeMessage(saved.current?.language || 'en')]
  );
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const messagesEndRef = useRef(null);
  const uiText = EZYBOT_UI_TEXT[language] || EZYBOT_UI_TEXT.en;
  const quickQuestions = EZYBOT_QUICK_QUESTIONS[language] || EZYBOT_QUICK_QUESTIONS.en;

  // Save current chat session in sessionStorage (cleared automatically when tab closes)
  useEffect(() => {
    try {
      const safeToStore = messages.slice(-30);
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ language, messages: safeToStore })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [messages, language]);

  // Smoothly scroll to the newest message whenever chat updates
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  // Close with Escape key for accessibility
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) setHasUnread(false);
      return next;
    });
  };

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    // Update the initial welcome message if the user hasn't started chatting yet
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].isWelcome) {
        return [makeWelcomeMessage(nextLang)];
      }
      return prev;
    });
  };

  const handleClear = () => {
    setMessages([makeWelcomeMessage(language)]);
    setInputValue('');
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleSend = useCallback(
    async (overrideText) => {
      const text = (typeof overrideText === 'string' ? overrideText : inputValue).trim();
      if (!text || isLoading) return;

      const userMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text,
        timestamp: new Date().toISOString(),
      };

      // Build clean prior history (exclude welcome/error bubbles)
      const historyForApi = messages
        .filter((msg) => !msg.isWelcome && !msg.isError)
        .map((msg) => ({ role: msg.role, text: msg.text }));

      setMessages((prev) => [...prev, userMessage]);
      if (typeof overrideText !== 'string') setInputValue('');
      setIsLoading(true);

      try {
        const data = await sendChatMessage({
          apiBaseUrl,
          message: text,
          history: historyForApi,
          language,
        });

        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            role: 'assistant',
            text: data.reply,
            isWarning: Boolean(data.sensitiveWarning),
            timestamp: new Date().toISOString(),
          },
        ]);
      } catch (error) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text:
              error?.message ||
              'Something went wrong. Please try again or reach out to info@ezyknotcareers.com.',
            isError: true,
            timestamp: new Date().toISOString(),
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [apiBaseUrl, inputValue, isLoading, language, messages]
  );

  // Show suggestion chips right below the welcome message (before the user sends a message)
  const hasUserSpoken = messages.some((msg) => msg.role === 'user');

  return (
    <div className="ezb-root" role="region" aria-label="EzyBot AI Assistant">
      {isOpen && (
        <section className="ezb-window" aria-label="EzyBot chat window">
          <ChatHeader
            uiText={uiText}
            language={language}
            onLanguageChange={handleLanguageChange}
            onClear={handleClear}
            onMinimize={() => setIsOpen(false)}
            onClose={() => setIsOpen(false)}
          />

          <div className="ezb-messages">
            <div className="ezb-brand-strip">
              {!logoFailed ? (
                <img
                  src={EZYKNOT_LOGO_URL}
                  alt="EzyKnot Careers"
                  className="ezb-brand-strip-logo"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <strong>EzyKnot Careers</strong>
              )}
              <span>• Official Virtual Assistant</span>
            </div>

            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} uiText={uiText} />
            ))}

            {!hasUserSpoken && !isLoading && (
              <QuickSuggestions
                heading={uiText.suggestionsHeading}
                questions={quickQuestions}
                disabled={isLoading}
                onSelect={(question) => handleSend(question)}
              />
            )}

            {isLoading && <TypingIndicator />}

            <div ref={messagesEndRef} />
          </div>

          <ChatInput
            value={inputValue}
            onChange={setInputValue}
            onSend={() => handleSend()}
            disabled={isLoading}
            uiText={uiText}
            autoFocus={isOpen}
          />
        </section>
      )}

      <FloatingButton
        isOpen={isOpen}
        hasUnread={hasUnread}
        label={uiText.launcherLabel}
        ariaLabel={uiText.launcherAria}
        onClick={handleToggle}
      />
    </div>
  );
}
