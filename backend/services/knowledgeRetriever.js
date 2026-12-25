/**
 * backend/services/knowledgeRetriever.js
 *
 * Manages the EzyKnot knowledge base and optionally refreshes lightweight
 * public signals (like checking live page titles / reachability) with strict
 * timeouts and safe fallback to the verified static knowledge base.
 *
 * Why this exists:
 * - Allows EzyBot to stay grounded in verified website information.
 * - Supports configurable `EZYKNOT_BASE_URL` and optional live refresh.
 * - Never breaks chat responses if the external website is slow or unreachable.
 */

import { env } from '../config/env.js';
import { createKnowledgeBase } from '../data/knowledgeBase.js';

const baseKnowledge = createKnowledgeBase(env.ezyknotBaseUrl);

// Simple in-memory cache for optional live website metadata
let liveCache = {
  checkedAt: null,
  reachable: null,
  homepageTitle: null,
  metaDescription: null,
};

/**
 * Extracts a simple HTML tag/meta value safely using bounded regex.
 */
function extractTitle(html) {
  const match = html.match(/<title[^>]*>([^<]{1,200})<\/title>/i);
  return match ? match[1].trim() : null;
}

function extractMetaDescription(html) {
  const match = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']{1,400})["']/i
  );
  return match ? match[1].trim() : null;
}

/**
 * Optionally fetches public homepage metadata from EzyKnot Careers.
 * Disabled by default (`ENABLE_LIVE_SITE_REFRESH=false`) so local tests and
 * cold starts stay fast and reliable.
 */
export async function refreshLiveSiteMetadataIfNeeded() {
  if (!env.enableLiveSiteRefresh) {
    return liveCache;
  }

  const cacheMaxAgeMs = env.liveSiteCacheMinutes * 60 * 1000;
  if (liveCache.checkedAt && Date.now() - liveCache.checkedAt < cacheMaxAgeMs) {
    return liveCache;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(env.ezyknotBaseUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'EzyBot-Metadata-Refresher/1.0',
        Accept: 'text/html',
      },
    });

    if (!response.ok) {
      liveCache = {
        checkedAt: Date.now(),
        reachable: false,
        homepageTitle: liveCache.homepageTitle,
        metaDescription: liveCache.metaDescription,
      };
      return liveCache;
    }

    const html = await response.text();
    liveCache = {
      checkedAt: Date.now(),
      reachable: true,
      homepageTitle: extractTitle(html) || liveCache.homepageTitle,
      metaDescription: extractMetaDescription(html) || liveCache.metaDescription,
    };
  } catch {
    // Gracefully keep static knowledge base if network request fails
    liveCache = {
      checkedAt: Date.now(),
      reachable: false,
      homepageTitle: liveCache.homepageTitle,
      metaDescription: liveCache.metaDescription,
    };
  } finally {
    clearTimeout(timeoutId);
  }

  return liveCache;
}

/**
 * Returns the full structured knowledge base plus any cached live metadata.
 */
export function getKnowledgeBase() {
  return {
    ...baseKnowledge,
    liveMetadata: liveCache.checkedAt ? liveCache : undefined,
  };
}

/**
 * Returns a concise public summary (safe for `GET /api/knowledge-summary`).
 * Contains NO secrets or internal server info.
 */
export function getPublicKnowledgeSummary() {
  return {
    brand: baseKnowledge.brand.name,
    baseUrl: env.ezyknotBaseUrl,
    lastVerifiedFromLiveSite: baseKnowledge.lastVerifiedFromLiveSite,
    courseCount: baseKnowledge.courses.length,
    internshipCount: baseKnowledge.internships.length,
    academicItemCount: baseKnowledge.academicResources.currentlyPublishedItems.length,
    links: baseKnowledge.links,
    contact: {
      email: baseKnowledge.contact.email,
      phone: baseKnowledge.contact.phoneDisplay,
      locations: baseKnowledge.contact.locations,
    },
  };
}

/**
 * Formats the verified knowledge base into a clean, readable prompt block
 * for Gemini so every response stays grounded in official EzyKnot facts.
 */
export function buildKnowledgeContextString() {
  const kb = getKnowledgeBase();

  const coursesText = kb.courses
    .map(
      (c, i) =>
        `${i + 1}. ${c.title} | Category: ${c.category} | Format: ${c.format} | Level: ${c.level} | Duration: ${c.duration} | Rating: ${c.rating}/5 | Published Fee: ${c.price} (original ${c.originalPrice}) | Summary: ${c.summary} | Link: ${c.categoryUrl}`
    )
    .join('\n');

  const tracksText = kb.homepageFeaturedTracks
    .map((t) => `- ${t.name}: ${t.note} Link: ${t.link}`)
    .join('\n');

  const internshipsText = kb.internships
    .map((item, i) => {
      const extra = item.eligibility ? ` | Eligibility: ${item.eligibility}` : '';
      const skills = item.skills ? ` | Skills: ${item.skills.join(', ')}` : '';
      return `${i + 1}. ${item.title} (${item.organization}) | Mode: ${item.mode} | Location: ${item.location} | Domain: ${item.domain} | Duration: ${item.duration} | Stipend: ${item.stipend} | Openings: ${item.openings} | Deadline: ${item.deadline}${extra}${skills} | Link: ${item.url}`;
    })
    .join('\n');

  const academicsText = kb.academicResources.currentlyPublishedItems
    .map(
      (a) => `- ${a.title} (${a.category}, ${a.exam}, ${a.date}) | PDF: ${a.downloadUrl}`
    )
    .join('\n');

  const liveNote =
    kb.liveMetadata && kb.liveMetadata.homepageTitle
      ? `\nLive Site Check: Reachable=${kb.liveMetadata.reachable}, Title="${kb.liveMetadata.homepageTitle}"`
      : '';

  return `
=== VERIFIED EZYKNOT CAREERS KNOWLEDGE BASE (verified ${kb.lastVerifiedFromLiveSite}) ===${liveNote}

BRAND & PLATFORM:
- Name: ${kb.brand.name} ("${kb.brand.tagline}")
- Overview: ${kb.brand.description}
- Who can use it: ${kb.brand.whoCanUse}
- Key highlights: ${kb.brand.highlights.join('; ')}
- Four pillars: ${kb.brand.pillars.join(', ')}

OFFICIAL WEBSITE LINKS:
- Home: ${kb.links.home}
- About Us: ${kb.links.about}
- All Courses: ${kb.links.courses}
- Course Categories: ${kb.links.categories}
- Colleges Directory: ${kb.links.colleges}
- Internships: ${kb.links.internships}
- Academic Resources: ${kb.links.academics}
- Rank Predictor: ${kb.links.rankPredictor}
- Verify Certificate: ${kb.links.verifyCertificate}
- Blog: ${kb.links.blog}
- Login: ${kb.links.login}
- Register: ${kb.links.register}
- Contact & Support: ${kb.links.contact}
- Student Dashboard (requires login): ${kb.links.studentDashboard}
- Student Courses (requires login): ${kb.links.studentCourses}
- Student Internships / My Applications (requires login): ${kb.links.studentInternships}
- Student Academics (requires login): ${kb.links.studentAcademics}
- Android App (Google Play): ${kb.links.googlePlayApp}

CONTACT & SUPPORT:
- Email: ${kb.contact.email} (use markdown link [${kb.contact.email}](mailto:${kb.contact.email}))
- Phone: ${kb.contact.phone} / ${kb.contact.phoneDisplay} (use markdown link [${kb.contact.phoneDisplay}](tel:+91${kb.contact.phone}))
- Locations: ${kb.contact.locations.join(', ')}
- Social: YouTube (${kb.contact.social.youtube}), Telegram (${kb.contact.social.telegram}), Instagram (${kb.contact.social.instagram})
- Inquiry form: ${kb.contact.inquiryFormNote}

HOMEPAGE FEATURED SKILL TRACKS:
${tracksText}

CURRENTLY PUBLISHED COURSES ON /courses (${kb.courses.length} total):
${coursesText}
Course Notes:
- ${kb.courseNotes.join('\n- ')}

CURRENTLY PUBLISHED INTERNSHIPS ON /internship (${kb.internships.length} total):
${internshipsText}
Internship Process:
- Filters: ${kb.internshipProcess.filters.join(', ')}
- How to apply: ${kb.internshipProcess.howToApply}
- Certificates: ${kb.internshipProcess.certificateNote}
- Non-technical roles: ${kb.internshipProcess.nonTechnicalNote}

ACADEMIC RESOURCES (/academics):
- Filter tabs available on the page: ${kb.academicResources.categoriesAvailableOnPage.join(', ')}
- Currently published resources:
${academicsText}
- Important note: ${kb.academicResources.unavailableNote}

RANK PREDICTOR (/rank-predictor):
- How it works: ${kb.rankPredictor.howItWorks}
- Current live status: ${kb.rankPredictor.currentLiveStatus}
- Colleges directory: ${kb.rankPredictor.collegesDirectoryNote}
- Disclaimer: ${kb.rankPredictor.disclaimer}

CERTIFICATE VERIFICATION (/verify-certificate):
- Serial format: ${kb.certificateVerification.serialFormat}
- Steps: ${kb.certificateVerification.howItWorks.join(' ')}
- Rule: ${kb.certificateVerification.securityRule}

REGISTRATION, LOGIN & STUDENT DASHBOARD:
- Registration steps: ${kb.registrationAndDashboard.registrationSteps.join(' ')}
- Login methods: ${kb.registrationAndDashboard.loginMethods.join(' ')}
- Dashboard: ${kb.registrationAndDashboard.dashboardInfo}
- Privacy rule: ${kb.registrationAndDashboard.privacyRule}

BLOG: ${kb.blog.pageUrl} — ${kb.blog.note}
FAQ & POLICIES NOTE: ${kb.legalAndFaqNote}
=== END OF KNOWLEDGE BASE ===
`.trim();
}
