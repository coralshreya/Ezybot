/**
 * frontend/src/components/QuickSuggestions.jsx
 *
 * Clickable suggestion chips that immediately send common student questions
 * (Explore Courses, Find Internships, Academic Resources, Rank Predictor, etc.).
 */

import React from 'react';

export function QuickSuggestions({ heading, questions, disabled, onSelect }) {
  return (
    <div className="ezb-suggestions">
      <p className="ezb-suggestions-label">{heading}</p>
      <div className="ezb-suggestions-grid">
        {questions.map((question) => (
          <button
            key={question}
            type="button"
            className="ezb-chip"
            disabled={disabled}
            onClick={() => onSelect(question)}
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
}
