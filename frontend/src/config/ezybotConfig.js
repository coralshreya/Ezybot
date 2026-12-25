/**
 * frontend/src/config/ezybotConfig.js
 *
 * Central UI configuration for EzyBot.
 * Keeps copy, welcome message, quick suggestions, URLs, and branding tokens
 * easy to customize without touching component logic.
 */

export const DEFAULT_EZYKNOT_BASE_URL =
  import.meta.env?.VITE_EZYKNOT_BASE_URL || 'https://www.ezyknotcareers.com';

export const DEFAULT_API_BASE_URL =
  import.meta.env?.VITE_EZYBOT_API_URL || '';

export const EZYBOT_WELCOME_MESSAGE = {
  en: `Hey there! 👋 I'm EzyBot, your AI assistant at Ezyknot Careers.\nI can help you explore courses, discover internships, find academic resources, understand the Rank Predictor and answer your questions.\nWhat would you like to explore today?`,
  hi: `नमस्ते! 👋 मैं EzyBot हूँ, Ezyknot Careers का आपका AI असिस्टेंट।\nमैं आपको कोर्सेज खोजने, इंटर्नशिप देखने, एकेडमिक रिसोर्सेज ढूँढने, Rank Predictor समझने और आपके सवालों के जवाब देने में मदद कर सकता हूँ।\nआज आप क्या जानना चाहेंगे?`,
};

export const EZYBOT_QUICK_QUESTIONS = {
  en: [
    'Explore Courses',
    'Find Internships',
    'Academic Resources',
    'How does Rank Predictor work?',
    'Verify My Certificate',
    'How do I register?',
  ],
  hi: [
    'कोर्सेज देखें (Explore Courses)',
    'इंटर्नशिप खोजें',
    'एकेडमिक रिसोर्सेज',
    'Rank Predictor कैसे काम करता है?',
    'सर्टिफिकेट वेरिफाई करें',
    'रजिस्टर कैसे करें?',
  ],
};

export const EZYBOT_UI_TEXT = {
  en: {
    subtitle: 'AI Counsellor',
    online: 'Online',
    placeholder: 'Ask in English or Hindi...',
    sendLabel: 'Send message',
    clearTitle: 'Clear conversation',
    minimizeTitle: 'Minimize chat',
    closeTitle: 'Close chat',
    launcherLabel: 'Ask EzyBot',
    launcherAria: 'Open EzyBot AI Assistant',
    suggestionsHeading: 'Quick questions',
    privacyNote: 'AI assistant • Never share OTPs or passwords',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    clearConfirm: 'Conversation cleared. How can I help you today? 👋',
  },
  hi: {
    subtitle: 'AI काउंसलर',
    online: 'ऑनलाइन',
    placeholder: 'हिंदी या अंग्रेज़ी में पूछें...',
    sendLabel: 'संदेश भेजें',
    clearTitle: 'चैट साफ़ करें',
    minimizeTitle: 'छोटा करें',
    closeTitle: 'चैट बंद करें',
    launcherLabel: 'EzyBot से पूछें',
    launcherAria: 'EzyBot AI असिस्टेंट खोलें',
    suggestionsHeading: 'त्वरित सवाल',
    privacyNote: 'AI असिस्टेंट • OTP या पासवर्ड कभी साझा न करें',
    copyLabel: 'कॉपी',
    copiedLabel: 'कॉपी हुआ',
    clearConfirm: 'चैट साफ़ हो गई है। आज मैं आपकी क्या मदद कर सकता हूँ? 👋',
  },
};

export const EZYKNOT_LOGO_URL = `${DEFAULT_EZYKNOT_BASE_URL}/logos/ezyknot-logo.png`;
export const SESSION_STORAGE_KEY = 'ezybot_chat_session_v1';
export const MAX_INPUT_LENGTH = 1000;
