/**
 * frontend/src/demo/DemoHostPage.jsx
 *
 * Minimal local preview shell styled with EzyKnot's exact palette
 * (#102860 navy, #f4a100 amber, #faf8f4 cream) so you can visually test
 * EzyBot without recreating the entire EzyKnot Careers website.
 */

import React, { useState } from 'react';
import { DEFAULT_EZYKNOT_BASE_URL, EZYKNOT_LOGO_URL } from '../config/ezybotConfig.js';

export function DemoHostPage() {
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="demo-page">
      <header className="demo-nav">
        <div className="demo-nav-inner">
          <a href={DEFAULT_EZYKNOT_BASE_URL} target="_blank" rel="noopener noreferrer" className="demo-brand">
            {!logoError ? (
              <img
                src={EZYKNOT_LOGO_URL}
                alt="EzyKnot Careers"
                className="demo-logo"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="demo-brand-fallback">EzyKnot Careers</span>
            )}
          </a>
          <span className="demo-badge">EzyBot Local Integration Preview</span>
        </div>
      </header>

      <section className="demo-hero">
        <div className="demo-hero-inner">
          <span className="demo-pill">Standalone Embeddable Widget Preview</span>
          <h1>
            EzyBot for <span>EzyKnot Careers</span>
          </h1>
          <p>
            This lightweight preview mirrors EzyKnot Careers&apos; navy, amber, and cream
            branding so you can test the floating <strong>EzyBot</strong> widget in the
            bottom-right corner before embedding it into the live Next.js website.
          </p>
          <div className="demo-actions">
            <a
              href={DEFAULT_EZYKNOT_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="demo-btn-primary"
            >
              Visit Live Site ↗
            </a>
            <a
              href={`${DEFAULT_EZYKNOT_BASE_URL}/courses`}
              target="_blank"
              rel="noopener noreferrer"
              className="demo-btn-secondary"
            >
              View Live Courses
            </a>
          </div>
        </div>
      </section>

      <main className="demo-main">
        <h2>Try asking EzyBot:</h2>
        <div className="demo-cards">
          <div className="demo-card">
            <h3>🎓 Course Counselling</h3>
            <p>&ldquo;I want to learn AI automation as a beginner. Which course should I pick?&rdquo;</p>
          </div>
          <div className="demo-card">
            <h3>💼 Internships</h3>
            <p>&ldquo;Which remote internships are currently open on EzyKnot?&rdquo;</p>
          </div>
          <div className="demo-card">
            <h3>📊 Rank Predictor</h3>
            <p>&ldquo;How does the EzyKnot Rank Predictor work and is it guaranteed?&rdquo;</p>
          </div>
          <div className="demo-card">
            <h3>🌐 Hindi Support</h3>
            <p>&ldquo;EzyKnot पर सर्टिफिकेट वेरिफाई और रजिस्टर कैसे करें?&rdquo;</p>
          </div>
        </div>
        <p className="demo-note">
          Note: To enable live AI replies locally, add your <code>GEMINI_API_KEY</code> in{' '}
          <code>backend/.env</code> and run both the backend and frontend servers.
        </p>
      </main>
    </div>
  );
}
