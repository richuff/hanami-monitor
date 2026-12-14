import React from 'react';
import { FA_TO_LUCIDE, LUCIDE_ICONS } from './lucideRegistry.js';

const FA_STYLE_TOKENS = new Set(['fa-solid', 'fa-regular', 'fa-brands', 'fa-light', 'fa-thin', 'fa-duotone', 'fas', 'far', 'fab']);

/**
 * Parse a FontAwesome-style class string (e.g. "fa-solid fa-brain text-brand-600 fa-spin")
 * into { lucideName, extraClasses }.
 */
export function parseIconClasses(className = '') {
  if (!className || typeof className !== 'string') {
    return { lucideName: null, extraClasses: '' };
  }
  const tokens = className.trim().split(/\s+/).filter(Boolean);
  let lucideName = null;
  let spinning = false;
  const kept = [];

  for (const tok of tokens) {
    if (FA_STYLE_TOKENS.has(tok)) continue;
    if (tok === 'fa-spin' || tok === 'fa-pulse') {
      spinning = true;
      continue;
    }
    if (tok.startsWith('lucide-')) {
      const candidate = tok.slice('lucide-'.length);
      if (LUCIDE_ICONS[candidate]) {
        lucideName = candidate;
        continue;
      }
    }
    if (tok.startsWith('fa-')) {
      const mapped = FA_TO_LUCIDE[tok];
      if (mapped) {
        lucideName = mapped;
        continue;
      }
      // Fallback: strip fa- prefix if directly matches a Lucide icon
      const bare = tok.slice(3);
      if (LUCIDE_ICONS[bare]) {
        lucideName = bare;
        continue;
      }
      continue;
    }
    kept.push(tok);
  }

  if (spinning) kept.push('animate-spin');
  return { lucideName, extraClasses: kept.join(' ') };
}

export function isIconClassName(className) {
  if (!className || typeof className !== 'string') return false;
  return /\b(fa-[a-z0-9-]+|lucide-[a-z0-9-]+)\b/.test(className);
}

/**
 * Unified Lucide SVG icon component (uniform 1.75px stroke weight, rounded caps/joins).
 */
export default function LucideIcon({
  name,
  className = '',
  style,
  strokeWidth = 1.75,
  title,
  ...rest
}) {
  const iconKey = LUCIDE_ICONS[name] ? name : 'sparkles';
  const nodes = LUCIDE_ICONS[iconKey] || [];
  const mergedClass = `lucide-icon inline-block shrink-0 align-[-0.14em]${className ? ` ${className}` : ''}`;

  return React.createElement(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      width: '1.08em',
      height: '1.08em',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': title ? undefined : 'true',
      className: mergedClass,
      style,
      ...rest,
    },
    title ? React.createElement('title', { key: 'title' }, title) : null,
    ...nodes.map(([tag, attrs], idx) => React.createElement(tag, { ...attrs, key: idx })),
  );
}
