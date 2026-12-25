/**
 * frontend/src/main.jsx
 *
 * Entry point for local development preview (`npm run dev:frontend`).
 * Renders a lightweight integration preview canvas alongside the real EzyBotWidget.
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import { EzyBotWidget } from './components/EzyBotWidget.jsx';
import { DEFAULT_API_BASE_URL } from './config/ezybotConfig.js';
import { DemoHostPage } from './demo/DemoHostPage.jsx';
import './demo/demo.css';
import './styles/ezybot.css';

const root = createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <DemoHostPage />
    <EzyBotWidget apiBaseUrl={DEFAULT_API_BASE_URL} />
  </React.StrictMode>
);
