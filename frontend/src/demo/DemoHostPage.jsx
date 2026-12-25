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
          <span className="demo-badge">Live EzyBot Demo</span>
        </div>
      </header>

      <section className="demo-hero">
        <div className="demo-hero-inner">
          <span className="demo-pill">AI Student Counsellor • English &amp; Hindi</span>
          <h1>
            Meet <span>EzyBot</span> for EzyKnot Careers
          </h1>
          <p>
            Click the floating <strong>EzyBot</strong> button in the bottom-right corner to
            try the live AI assistant. Ask about courses, internships, academic resources,
            the Rank Predictor, certificate verification, or registration — in English or Hindi!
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
          Built as a standalone, Shadow DOM-isolated widget ready to embed into{' '}
          <a href={DEFAULT_EZYKNOT_BASE_URL} target="_blank" rel="noopener noreferrer">
            ezyknotcareers.com
          </a>{' '}
          with a single <code>&lt;script&gt;</code> tag.
        </p>
      </main>
    </div>
  );
}
