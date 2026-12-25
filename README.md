# EzyBot — AI-Powered Student Counsellor for EzyKnot Careers

**EzyBot** is a standalone, embeddable AI chatbot built specifically for **[EzyKnot Careers](https://www.ezyknotcareers.com/)**. It matches EzyKnot's deep navy (`#102860`), warm amber (`#f4a100`), and cream (`#faf8f4`) design system, communicates naturally in **English & Hindi**, and uses the **Google Gemini API** behind a secure **Node.js + Express** backend.

Because the EzyKnot website source code was not in this folder, EzyBot is packaged as:
1. A **backend API** (`backend/`) that securely talks to Google Gemini using a verified EzyKnot knowledge base.
2. A **React + Vite widget** (`frontend/`) for local preview **and** a **Shadow DOM-isolated embed script** (`frontend/dist-embed/ezybot-widget.js`) that drops right into the live Next.js website without CSS conflicts.

---

## Project Structure

```text
EZyknot/
├── .env.example                    # Placeholder environment variables (safe to commit)
├── .gitignore                      # Ignores .env*, node_modules, builds, logs
├── package.json                    # Convenience scripts for backend, frontend, embed & tests
├── README.md
│
├── backend/                        # Node.js + Express + Gemini API server
│   ├── package.json
│   ├── server.js                   # Main Express entry point (CORS, Helmet, JSON limits)
│   ├── config/
│   │   └── env.js                  # Loads & validates .env (never prints secrets)
│   ├── data/
│   │   └── knowledgeBase.js        # Verified EzyKnot Careers facts, courses, internships & URLs
│   ├── services/
│   │   ├── geminiService.js        # Calls Gemini REST API with x-goog-api-key header
│   │   └── knowledgeRetriever.js   # Builds prompt context + optional live site metadata refresh
│   ├── middleware/
│   │   ├── rateLimiter.js          # Protects /api/chat against abuse
│   │   └── validateChat.js         # Validates messages & blocks pasted OTPs/passwords
│   └── routes/
│       └── chatRoutes.js           # GET /api/health, /api/knowledge-summary, POST /api/chat
│
├── frontend/                       # React + Vite chatbot widget & preview shell
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js              # Local dev server (proxies /api -> localhost:5000)
│   ├── vite.embed.config.js        # Builds single-file dist-embed/ezybot-widget.js
│   └── src/
│       ├── main.jsx                # Local preview entry
│       ├── embed.jsx               # Shadow DOM embed entry for the live site
│       ├── config/ezybotConfig.js  # Welcome message, quick questions, URLs & UI copy
│       ├── services/chatApi.js     # Sends chat requests to backend /api/chat
│       ├── utils/formatMessage.jsx # XSS-safe markdown-lite renderer (links, bold, lists)
│       ├── styles/ezybot.css       # EzyKnot-branded, responsive widget styles
│       ├── components/             # Reusable React components
│       │   ├── EzyBotWidget.jsx
│       │   ├── FloatingButton.jsx
│       │   ├── ChatHeader.jsx
│       │   ├── ChatMessage.jsx
│       │   ├── QuickSuggestions.jsx
│       │   ├── TypingIndicator.jsx
│       │   ├── ChatInput.jsx
│       │   └── EzyBotAvatar.jsx
│       └── demo/                   # Minimal local preview page (NOT the live site)
│
└── tests/
    └── api-smoke-test.mjs          # Automated security, validation & API tests
```

---

## Key Features

- **Real AI via Google Gemini API** (`gemini-3.5-flash-lite` by default, configurable via `GEMINI_MODEL`).
- **Grounded EzyKnot Knowledge Base** built directly from `https://www.ezyknotcareers.com/` (11 published courses, 9 published internships, academic resources, Rank Predictor status, QR/serial `EK/YY/###` certificate verification, Mobile OTP registration, contact details).
- **Strict Honesty Guardrails**: Never invents fees, salaries, placement guarantees, cutoffs, exam dates, or certificate authenticity outcomes.
- **English & Hindi Support**: Responds naturally in English, Hindi (Devanagari), or Hinglish, plus includes an `EN | हिं` toggle pill in the header.
- **Follow-up Context**: Maintains chat history in `sessionStorage` for the current browser session.
- **Privacy & Security**:
  - `GEMINI_API_KEY` stays strictly in `backend/.env` (`process.env.GEMINI_API_KEY`).
  - Sent via the `x-goog-api-key` HTTP header (never embedded in URLs).
  - Rate limiting, Helmet security headers, strict CORS allowlist, input length limits.
  - Detects pasted OTPs/passwords and immediately warns the user without forwarding them to Gemini.
  - XSS-safe message rendering (React JSX nodes only — zero `dangerouslySetInnerHTML`).
- **Exact EzyKnot Aesthetic**: Bottom-right animated launcher, responsive desktop/mobile layout, 6 clickable quick-suggestion buttons, typing indicator, copy button, Clear / Minimize / Close controls.

---

## 1. Local Setup (Step by Step)

### Prerequisites
- **Node.js 18+** (you can check with `node -v`)
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

### Step 1: Install dependencies
From the project root (`EZyknot/`):

```powershell
npm.cmd --prefix backend install
npm.cmd --prefix frontend install
```

*(Using `npm.cmd` avoids Windows PowerShell execution policy warnings for `npm.ps1`.)*

### Step 2: Configure your API key safely
Copy `.env.example` to `backend/.env`:

```powershell
Copy-Item .env.example backend/.env
```

Open `backend/.env` and replace the placeholder with your real Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=5000
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:5000,https://www.ezyknotcareers.com,https://ezyknotcareers.com
EZYKNOT_BASE_URL=https://www.ezyknotcareers.com
```

> **Security Reminder:** `.env*` is in `.gitignore`. NEVER commit `backend/.env`, never paste your API key into frontend code, and never push secrets to GitHub.

### Step 3: Run the backend API
In terminal 1:

```powershell
npm.cmd --prefix backend run dev
```

You should see:
```text
✅ EzyBot backend running on http://localhost:5000
   Gemini model: gemini-2.5-flash
   GEMINI_API_KEY configured: YES
```

Verify health in your browser: `http://localhost:5000/api/health`

### Step 4: Run the frontend preview
In terminal 2:

```powershell
npm.cmd --prefix frontend run dev
```

Open `http://localhost:5173` and click the floating **EzyBot** button at the bottom-right corner!

---

## 2. Running Automated Tests & Builds

### Run backend smoke tests
Tests health checks, knowledge summary, input validation, OTP/password privacy protection, CORS rules, rate-limit headers, and verifies no API keys leak:

```powershell
node tests/api-smoke-test.mjs
```

### Build production preview + embeddable widget bundle
```powershell
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run build:embed
```

This creates:
- `frontend/dist/` — static build of the preview app.
- `frontend/dist-embed/ezybot-widget.js` — **single self-contained widget script** ready to embed on the live EzyKnot website.

---

## 3. Deploying Publicly

### A. Deploy the Backend (`backend/`)
Use **Render**, **Railway**, or any Node.js host:
1. Set **Root Directory** to `backend`.
2. Build command: `npm install`
3. Start command: `npm start`
4. Add environment variables in the host's dashboard (**never** commit `.env`):
   - `GEMINI_API_KEY` = your real key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - `NODE_ENV` = `production`
   - `ALLOWED_ORIGINS` = `https://www.ezyknotcareers.com,https://ezyknotcareers.com`
   - `EZYKNOT_BASE_URL` = `https://www.ezyknotcareers.com`
   - `ENABLE_LIVE_SITE_REFRESH` = `false` (or `true` to periodically refresh homepage metadata)
5. Confirm `https://YOUR-BACKEND-URL/api/health` returns `"status": "ok"` and `"aiConfigured": true`.

### B. Host the Embeddable Widget Script (`ezybot-widget.js`)
Upload `frontend/dist-embed/ezybot-widget.js` to any static host or CDN:
- Inside EzyKnot's own Next.js repo: copy it to `public/ezybot-widget.js` (simplest!), **OR**
- Host it on Vercel / Netlify / Cloudflare Pages.

---

## 4. Integrating EzyBot Into Live `ezyknotcareers.com` (Next.js App Router)

Because EzyKnot Careers runs on **Next.js (App Router)** with **Tailwind CSS v4**, EzyBot uses a **Shadow DOM** so its styles stay 100% isolated from your existing site.

### Option A — One-line `<Script>` integration (Recommended)
1. Copy `frontend/dist-embed/ezybot-widget.js` into your Next.js site's `public/` folder.
2. In your root `app/layout.tsx`, add:

```tsx
import Script from 'next/script';

// Inside <body>, just before </body>:
<Script
  src="/ezybot-widget.js"
  data-api-url="https://YOUR-DEPLOYED-BACKEND-URL"
  strategy="afterInteractive"
/>
```

### Option B — Direct React Component integration
If you prefer importing EzyBot as a React component inside Next.js:
1. Copy `frontend/src/components/`, `frontend/src/config/`, `frontend/src/services/`, `frontend/src/utils/`, and `frontend/src/styles/ezybot.css` into your Next.js project (e.g., `components/ezybot/`).
2. Add `'use client';` at the top of `EzyBotWidget.jsx`.
3. Render `<EzyBotWidget apiBaseUrl="https://YOUR-DEPLOYED-BACKEND-URL" />` inside `app/layout.tsx`.

---

## 5. Updating the Knowledge Base

Whenever you publish new courses, internships, academic PDFs, or exams on `ezyknotcareers.com`:
1. Edit [backend/data/knowledgeBase.js](backend/data/knowledgeBase.js).
2. Restart the backend server.
3. EzyBot immediately answers using the updated verified details.

You can also set `ENABLE_LIVE_SITE_REFRESH=true` in `backend/.env` to let EzyBot periodically check live homepage metadata (cached for `LIVE_SITE_CACHE_MINUTES`, with graceful fallback if unreachable).

---

## Support Contacts Used by EzyBot
- **Email:** [info@ezyknotcareers.com](mailto:info@ezyknotcareers.com)
- **Phone:** [+91 6200453132](tel:+916200453132)
- **Locations:** Purnia, Patna, Noida
