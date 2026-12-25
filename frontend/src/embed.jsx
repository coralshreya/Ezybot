/**
 * frontend/src/embed.jsx
 *
 * Self-contained embeddable entry point for EzyBot.
 *
 * How to embed on https://www.ezyknotcareers.com/ (or any HTML/Next.js page):
 *
 *   <script
 *     src="https://YOUR-HOSTED-WIDGET-URL/ezybot-widget.js"
 *     data-api-url="https://YOUR-HOSTED-BACKEND-URL"
 *     defer
 *   ></script>
 *
 * Why Shadow DOM?
 * EzyKnot Careers uses Tailwind CSS v4. Rendering EzyBot inside a Shadow DOM
 * completely isolates its styles from the host website so nothing breaks on
 * either side.
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import { EzyBotWidget } from './components/EzyBotWidget.jsx';
import widgetStyles from './styles/ezybot.css?inline';

const HOST_ID = 'ezybot-widget-root';

function readScriptConfig() {
  const scriptEl =
    document.currentScript ||
    document.querySelector('script[data-ezybot-script], script[src*="ezybot-widget"]');

  return {
    apiBaseUrl: scriptEl?.getAttribute('data-api-url') || '',
    defaultOpen: scriptEl?.getAttribute('data-default-open') === 'true',
  };
}

function mountEzyBot() {
  // Prevent double-mounting if the script is loaded twice (e.g., Next.js navigation)
  if (document.getElementById(HOST_ID)) return;

  const { apiBaseUrl, defaultOpen } = readScriptConfig();

  const host = document.createElement('div');
  host.id = HOST_ID;
  document.body.appendChild(host);

  const shadowRoot = host.attachShadow({ mode: 'open' });

  // Inject widget CSS strictly inside the Shadow DOM
  const styleTag = document.createElement('style');
  styleTag.textContent = widgetStyles;
  shadowRoot.appendChild(styleTag);

  const mountPoint = document.createElement('div');
  shadowRoot.appendChild(mountPoint);

  const root = createRoot(mountPoint);
  root.render(<EzyBotWidget apiBaseUrl={apiBaseUrl} defaultOpen={defaultOpen} />);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountEzyBot, { once: true });
} else {
  mountEzyBot();
}
