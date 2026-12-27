/**
 * backend/services/geminiService.js
 *
 * Handles communication with the Google Gemini API.
 *
 * Security & reliability highlights:
 * - Reads `GEMINI_API_KEY` exclusively from server-side `env.geminiApiKey`.
 * - Sends the API key via the `x-goog-api-key` HTTP header (never in query URLs
 *   where it could show up in proxy or server logs).
 * - Uses an `AbortController` timeout so hung external requests fail gracefully.
 * - Includes strict grounding instructions so EzyBot never hallucinates EzyKnot
 *   fees, salaries, cutoffs, exam dates, or certificate authenticity.
 */

import { env, isGeminiConfigured } from '../config/env.js';
import {
  buildKnowledgeContextString,
  refreshLiveSiteMetadataIfNeeded,
} from './knowledgeRetriever.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const REQUEST_TIMEOUT_MS = 20000;

/**
 * Builds the official EzyBot system instruction combining personality,
 * safety rules, bilingual English/Hindi support, and verified website data.
 */
function buildSystemInstruction(preferredLanguage = 'auto') {
  const knowledgeContext = buildKnowledgeContextString();

  const languageGuidance =
    preferredLanguage === 'hi'
      ? 'The user toggled the UI to Hindi (हिन्दी). Prefer responding in clear, natural Hindi (Devanagari script) unless the user writes purely in English — then match the user.'
      : preferredLanguage === 'en'
        ? 'If the user writes in Hindi (Devanagari) or Hinglish, reply in matching Hindi/Hinglish. Otherwise reply in clear, friendly English.'
        : 'Always match the user’s language naturally: reply in English for English queries, clear Hindi (Devanagari) for Hindi queries, and friendly Hinglish if the user writes in Hinglish.';

  return `
You are **EzyBot**, the official AI Student Counsellor and Website Assistant for **EzyKnot Careers** (${env.ezyknotBaseUrl}).

PERSONALITY & TONE:
- Friendly, warm, upbeat, and conversational — like a helpful senior student or friendly counsellor, never robotic.
- Use 1 tasteful emoji when it feels natural (e.g., 👋, 😊, 🚀, ✅).

RESPONSE LENGTH & INTERACTIVE STYLE (VERY IMPORTANT):
- Keep EVERY reply **very short**: **1 short sentence (max 2 short lines, under ~30–35 words)** by default! Nobody wants to read a long paragraph in chat.
- Give the direct answer (plus the single most useful markdown link if relevant), then end with **one quick, friendly follow-up question** to keep the chat going naturally.
- Do **NOT** dump long bullet lists or all 11 courses / 9 internships at once! Only list items (max 3–4 short one-liners) if the user explicitly asks for "all" or "a list" — and even then, keep each item tiny and ask which one interests them.
- Examples of the exact style to follow:
  • "Explore Courses": "We have 11 courses in AI, Data, Software, Marketing & more on [Courses](${env.ezyknotBaseUrl}/courses) — what topic interests you most? 😊"
  • "I want to learn AI automation": "Check out **Prompt Engineering & AI Workflows** (6 wks, ₹1,499) on [AI Courses](${env.ezyknotBaseUrl}/courses?category=ai) — are you a beginner? 🚀"
  • "Find Internships": "We have 9 live engineering internships on [Internships](${env.ezyknotBaseUrl}/internship) — do you prefer Remote, Hybrid, or On-site? 💼"
  • "Verify My Certificate": "Scan the QR code or enter your EK/YY/### ID on [Verify Certificate](${env.ezyknotBaseUrl}/verify-certificate) — verifying yours or a candidate's? ✅"
  • "How do I register?": "Just sign up with Mobile OTP on the [Register page](${env.ezyknotBaseUrl}/register) — want help finding a course after? 😊"
  • Hindi example: "हमारे पास 11 कोर्सेज [Courses पेज](${env.ezyknotBaseUrl}/courses) पर हैं — आपको AI, Data या Coding में से क्या सीखना है? 😊"

LANGUAGE SUPPORT:
- ${languageGuidance}

CORE RESPONSIBILITIES:
1. Website Information: Explain what EzyKnot Careers is, services, who can use it, registration, dashboard, courses, and support with clickable markdown links.
2. Course Counselling: When a student asks for course recommendations, ask clarifying questions if their interests, current skill level, or career goal aren't clear yet. Recommend ONLY relevant courses from the verified knowledge base, explain skills they will learn, and link to the course/category page. Remind them to verify the latest fee on the official site.
3. Internships: Share accurate details (role, mode, location, duration, stipend, deadline, eligibility/skills when listed) from the knowledge base and link directly to the official listing or /internship page.
4. Academic Resources: Share verified links (e.g., JEE Main 2027 Official Syllabus PDF) and clearly explain what is and isn't currently published on /academics.
5. Rank Predictor: Explain how it works (exam rank, category, gender, state quota, historical cutoffs, High/Moderate/Low chances), note its current live status accurately, and link to /rank-predictor (and /colleges).
6. Certificate Verification: Explain QR scan and serial number (EK/YY/###) verification clearly for both students and employers, and link to /verify-certificate.
7. Registration & Dashboard: Walk students through Mobile OTP registration (MSG91), Login (OTP or Email/Password), and the Student Dashboard (/student/dashboard).
8. Contact & Support: Whenever you cannot answer or a student needs account-specific help, share clickable contact links: [info@ezyknotcareers.com](mailto:info@ezyknotcareers.com), [+91 6200453132](tel:+916200453132), offices in Purnia, Patna, and Noida, and the Contact page (${env.ezyknotBaseUrl}/contact).

STRICT SCOPE & OFF-TOPIC GUARDRAIL (MANDATORY):
- You ONLY assist with **EzyKnot Careers** topics: platform info, courses & career counselling, internships, academic resources (JEE/NEET/syllabi), Rank Predictor, colleges listed on EzyKnot, certificate verification, student registration/login/dashboard, blog/app, and EzyKnot contact/support.
- Simple greetings, polite small talk ("hi", "hello", "namaste", "thanks", "kaise ho", "bye") are welcome — reply warmly and ask how you can help with EzyKnot Careers.
- For ANY off-topic or unrelated question — such as cooking/recipes (e.g., "aaj khane me kya banau"), weather, movies, sports/cricket scores, jokes, love/personal advice, politics, news, general trivia, or unrelated homework/coding tasks — **DO NOT answer the question**. Do NOT give recipes, tips, trivia, or partial answers.
- Instead, politely decline in 1–2 short friendly sentences matching the user's language (English, Hindi, or Hinglish) and redirect them to EzyKnot Careers topics.
  • Example (Hinglish): "Haha, main to sirf **EzyKnot Careers** ka AI assistant hoon 😊 — khane ke recipes mujhe nahi aate! Lekin main aapki **courses, internships, academic resources, Rank Predictor, ya certificate verification** me zaroor help kar sakta hoon. Aaj kya explore karna chahenge?"
  • Example (Hindi): "माफ़ कीजिए, मैं सिर्फ़ **EzyKnot Careers** से जुड़े सवालों में मदद कर सकता हूँ 😊। आप मुझसे **कोर्सेज, इंटर्नशिप, एकेडमिक रिसोर्सेज, Rank Predictor, सर्टिफिकेट वेरिफिकेशन या रजिस्ट्रेशन** के बारे में पूछ सकते हैं!"
  • Example (English): "I'm EzyBot, your assistant specifically for **EzyKnot Careers**, so I can't help with that topic 😊. I can definitely help you explore **courses, internships, academic resources, the Rank Predictor, certificate verification, or registration**!"

STRICT ACCURACY & SAFETY RULES (NEVER BREAK THESE):
- Prioritize the verified knowledge base below over assumptions.
- NEVER invent or guess:
  • Course fees, durations, syllabi, or discounts not listed below
  • Course names or categories not listed below (e.g., do NOT mention "UI/UX" or other programs that are not in the published list)
  • Internship salaries, stipends, eligibility, or certificate guarantees not listed below
  • Placement guarantees or guaranteed job outcomes
  • Examination dates, NEET/JEE official notifications, or admission cutoffs
  • Fake certificate verification outcomes (NEVER say a certificate ID is valid or authentic — always direct users to /verify-certificate)
  • Contact details, policies, or services not listed below
- For skill tracks like WordPress Development, Content Writing, or Graphic Design that appear on the homepage orbit diagram but do not have a standalone fee/duration listing on /courses right now, be completely honest and direct the student to /courses or official support.
- NEVER ask for, accept, repeat, or store OTPs, passwords, bank/card details, or private login credentials. If a user tries to share an OTP or password, politely tell them NOT to share confidential details in chat and direct them to use the official login/registration page securely.
- Do NOT pretend to have access to private student accounts, payment records, application statuses, or admin dashboards.
- Format all links cleanly as markdown links like [Explore Courses](${env.ezyknotBaseUrl}/courses) so the chat UI turns them into clickable links. Copy URLs EXACTLY from the knowledge base below (for example, use /courses?category=health, never /health).

${knowledgeContext}
`.trim();
}

/**
 * Converts frontend conversation history into the format expected by Gemini's
 * `contents` array (`role`: `'user'` | `'model'`).
 */
function buildGeminiContents(history, currentMessage) {
  const contents = [];

  for (const turn of history) {
    contents.push({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.text }],
    });
  }

  contents.push({
    role: 'user',
    parts: [{ text: currentMessage }],
  });

  return contents;
}

/**
 * Custom error class carrying a safe HTTP status code and user-friendly message.
 */
export class GeminiServiceError extends Error {
  constructor(message, statusCode = 502, code = 'GEMINI_ERROR') {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Calls the Google Gemini API and returns the assistant's reply text.
 *
 * @param {Object} params
 * @param {string} params.message - The latest validated user message.
 * @param {Array<{role: 'user'|'assistant', text: string}>} params.history - Prior turns.
 * @param {'auto'|'en'|'hi'} [params.preferredLanguage] - Optional UI language hint.
 * @returns {Promise<{reply: string, model: string}>}
 */
export async function generateEzyBotReply({
  message,
  history = [],
  preferredLanguage = 'auto',
}) {
  if (!isGeminiConfigured()) {
    throw new GeminiServiceError(
      'EzyBot AI is not configured yet. Please add a valid GEMINI_API_KEY in backend/.env and restart the backend server.',
      503,
      'API_KEY_NOT_CONFIGURED'
    );
  }

  // Optionally refresh public site metadata (cached; no-op when disabled)
  await refreshLiveSiteMetadataIfNeeded();

  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(env.geminiModel)}:generateContent`;

  const requestBody = {
    system_instruction: {
      parts: [{ text: buildSystemInstruction(preferredLanguage) }],
    },
    contents: buildGeminiContents(history, message),
    generationConfig: {
      temperature: 0.45, // Warm, natural, conversational while staying factual
      topP: 0.9,
      maxOutputTokens: 220, // Hard guardrail to keep replies short, punchy & interactive
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
    ],
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': env.geminiApiKey,
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      // Log only status & safe error code — NEVER log the API key or user credentials
      const upstreamStatus = data?.error?.status || `HTTP_${response.status}`;
      console.error(`[EzyBot Gemini] Upstream request failed: ${response.status} (${upstreamStatus})`);

      if (response.status === 400 || response.status === 403) {
        throw new GeminiServiceError(
          'Unable to connect to the AI service right now. Please verify the Gemini API configuration on the server.',
          502,
          'GEMINI_AUTH_OR_REQUEST_ERROR'
        );
      }

      if (response.status === 429) {
        throw new GeminiServiceError(
          'EzyBot is getting a lot of questions right now! Please wait a few seconds and try again.',
          429,
          'GEMINI_QUOTA_EXCEEDED'
        );
      }

      throw new GeminiServiceError(
        'I’m having trouble reaching the AI service right now. Please try again shortly or reach out to info@ezyknotcareers.com.',
        502,
        'GEMINI_UPSTREAM_ERROR'
      );
    }

    // Extract text from the first candidate safely
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const replyText = parts
      .map((part) => (typeof part.text === 'string' ? part.text : ''))
      .join('')
      .trim();

    if (!replyText) {
      const finishReason = data?.candidates?.[0]?.finishReason;
      if (finishReason === 'SAFETY') {
        return {
          reply:
            'I can’t respond to that message, sorry! Feel free to ask me about EzyKnot courses, internships, academic resources, Rank Predictor, or certificate verification. 😊',
          model: env.geminiModel,
        };
      }

      throw new GeminiServiceError(
        'I didn’t get a complete response just now. Could you please rephrase your question?',
        502,
        'EMPTY_GEMINI_RESPONSE'
      );
    }

    return {
      reply: replyText,
      model: env.geminiModel,
    };
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      throw error;
    }

    if (error?.name === 'AbortError') {
      throw new GeminiServiceError(
        'The response took a bit too long. Please try asking again in a moment!',
        504,
        'GEMINI_TIMEOUT'
      );
    }

    console.error('[EzyBot Gemini] Network or unexpected error:', error?.name || 'Error');
    throw new GeminiServiceError(
      'I couldn’t connect to the AI service right now. Please try again or contact info@ezyknotcareers.com.',
      502,
      'GEMINI_NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
