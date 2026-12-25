/**
 * frontend/src/utils/formatMessage.jsx
 *
 * Safely converts EzyBot's lightweight markdown (bold, bullet lists, numbered lists,
 * markdown links, bare URLs, and emails) into React JSX elements.
 *
 * Security highlight:
 * - ZERO `dangerouslySetInnerHTML` — completely immune to XSS injection.
 * - Strict URL protocol allowlist: only `https:`, `http:`, `mailto:`, and `tel:`
 *   are converted into clickable links.
 */

import React from 'react';

const SAFE_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/**
 * Validates that a link URL uses a safe protocol before rendering an `<a>` tag.
 */
function isSafeUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return SAFE_LINK_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Renders inline formatting: **bold**, [label](url), bare URLs, and email addresses.
 */
function renderInline(text, keyPrefix) {
  // Matches markdown links, bold (**), italic (*), inline code (`), bare URLs, or emails
  const tokenRegex =
    /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`\n]+`|https?:\/\/[^\s<>()]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

  const nodes = [];
  let lastIndex = 0;
  let match;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    // 1. Markdown link: [Text](https://...) or mailto: / tel:
    if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (linkMatch && isSafeUrl(linkMatch[2])) {
        const [, label, href] = linkMatch;
        const isExternal = href.startsWith('http://') || href.startsWith('https://');
        nodes.push(
          <a
            key={key}
            href={href}
            className="ezb-link"
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
          >
            {label}
            {isExternal ? ' ↗' : ''}
          </a>
        );
      } else {
        nodes.push(token);
      }
    }
    // 2. Bold text: **highlight**
    else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    }
    // 2b. Italic text: *emphasis*
    else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    }
    // 2c. Inline code: `EK/YY/###`
    else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      nodes.push(
        <code key={key} className="ezb-inline-code">
          {token.slice(1, -1)}
        </code>
      );
    }
    // 3. Bare URL: https://...
    else if (token.startsWith('http://') || token.startsWith('https://')) {
      // Trim trailing punctuation commonly attached in sentences
      const cleanUrl = token.replace(/[.,;:!?]+$/, '');
      const trailing = token.slice(cleanUrl.length);
      if (isSafeUrl(cleanUrl)) {
        nodes.push(
          <a
            key={key}
            href={cleanUrl}
            className="ezb-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            {cleanUrl} ↗
          </a>
        );
        if (trailing) nodes.push(trailing);
      } else {
        nodes.push(token);
      }
    }
    // 4. Bare email address
    else if (token.includes('@')) {
      nodes.push(
        <a key={key} href={`mailto:${token}`} className="ezb-link">
          {token}
        </a>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Renders full multi-line bot/user message text into paragraphs and clean lists.
 */
export function FormattedMessage({ text }) {
  if (!text) return null;

  const lines = String(text).split(/\r?\n/);
  const blocks = [];
  let listBuffer = null;

  const flushList = (keyIdx) => {
    if (!listBuffer) return;
    const Tag = listBuffer.type === 'ol' ? 'ol' : 'ul';
    blocks.push(
      <Tag key={`list-${keyIdx}`} className="ezb-list">
        {listBuffer.items.map((item, idx) => (
          <li key={idx}>{renderInline(item, `li-${keyIdx}-${idx}`)}</li>
        ))}
      </Tag>
    );
    listBuffer = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) {
      flushList(index);
      return;
    }

    // Bullet item (-, *, •)
    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (!listBuffer || listBuffer.type !== 'ul') {
        flushList(index);
        listBuffer = { type: 'ul', items: [] };
      }
      listBuffer.items.push(bulletMatch[1]);
      return;
    }

    // Numbered item (1. ...)
    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (!listBuffer || listBuffer.type !== 'ol') {
        flushList(index);
        listBuffer = { type: 'ol', items: [] };
      }
      listBuffer.items.push(orderedMatch[1]);
      return;
    }

    // Plain paragraph
    flushList(index);
    blocks.push(
      <p key={`p-${index}`} className="ezb-paragraph">
        {renderInline(line, `p-${index}`)}
      </p>
    );
  });

  flushList('end');
  return <div className="ezb-formatted-content">{blocks}</div>;
}
