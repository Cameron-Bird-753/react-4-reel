// Hash router: docs/architecture/engine-spec.md section 3. The URL holds the
// whole route (`#/...`), so a tab restore or a copied link opens the same page.
import { useSyncExternalStore } from 'react';
import type { CycleStepId } from '../engine/cycle';
import { isCycleStepId } from '../engine/cycle';
import type { TrackId } from '../engine/types';
import { TRACKS } from '../engine/types';

export type Route =
  | { name: 'home' }
  | { name: 'track'; track: TrackId }
  // `variant` is the `?v=` value of a lesson link; the page keeps it in the
  // URL so a copied link opens the same variant (engine-spec section 10).
  | { name: 'lesson'; id: string; variant?: string }
  | { name: 'field-guide' }
  | { name: 'field-guide-entry'; id: string }
  | { name: 'concepts' }
  | { name: 'concept'; id: string }
  | { name: 'glossary' }
  // Spot-the-bug drills page (practice-spec section 2).
  | { name: 'drills' }
  // The guide to the React update cycle; `step` is the selected step from
  // `?step=` (usability-spec section 5.2). An unknown step is left out so the
  // page falls back to the first step.
  | { name: 'react-cycle'; step?: CycleStepId }
  // The editor sandbox (sandbox-spec section 6); `starter` is the `?starter=`
  // value as given (the page falls back to the first starter for an unknown id).
  | { name: 'sandbox'; starter?: string }
  // The animations (visuals-spec section 1) and the optimisation guide.
  | { name: 'visuals' }
  | { name: 'visual'; id: string }
  | { name: 'optimise' }
  | { name: 'not-found' };

function isTrackId(value: string): value is TrackId {
  return Object.hasOwn(TRACKS, value);
}

export function parseRoute(path: string): Route {
  // The query belongs to the route (`#/lesson/b14?v=bad`); it is not part of
  // the decoded path segments.
  const withoutHash = path.replace(/^#/, '');
  const queryIndex = withoutHash.indexOf('?');
  const pathPart = queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex);
  const query = queryIndex === -1 ? '' : withoutHash.slice(queryIndex + 1);
  const trimmed = pathPart.replace(/^\/+|\/+$/g, '');
  if (trimmed === '') {
    return { name: 'home' };
  }

  let segments: string[];
  try {
    segments = trimmed.split('/').map((segment) => decodeURIComponent(segment));
  } catch {
    return { name: 'not-found' };
  }

  if (segments.length === 2) {
    const [section, value] = segments;
    if (section === 'track' && isTrackId(value)) {
      return { name: 'track', track: value };
    }
    if (section === 'lesson' && value !== '') {
      const variant = new URLSearchParams(query).get('v');
      return variant ? { name: 'lesson', id: value, variant } : { name: 'lesson', id: value };
    }
    if (section === 'visuals' && value !== '') {
      return { name: 'visual', id: value };
    }
    if (section === 'concepts' && value !== '') {
      return { name: 'concept', id: value };
    }
    if (section === 'field-guide' && value !== '') {
      return { name: 'field-guide-entry', id: value };
    }
  }

  if (segments.length === 1) {
    if (segments[0] === 'glossary') {
      return { name: 'glossary' };
    }
    if (segments[0] === 'concepts') {
      return { name: 'concepts' };
    }
    if (segments[0] === 'field-guide') {
      return { name: 'field-guide' };
    }
    if (segments[0] === 'visuals') {
      return { name: 'visuals' };
    }
    if (segments[0] === 'optimise') {
      return { name: 'optimise' };
    }
    if (segments[0] === 'drills') {
      return { name: 'drills' };
    }
    if (segments[0] === 'sandbox') {
      const starter = new URLSearchParams(query).get('starter');
      return starter ? { name: 'sandbox', starter } : { name: 'sandbox' };
    }
    if (segments[0] === 'react-cycle') {
      const step = new URLSearchParams(query).get('step');
      return step !== null && isCycleStepId(step)
        ? { name: 'react-cycle', step }
        : { name: 'react-cycle' };
    }
  }

  return { name: 'not-found' };
}

function subscribeToHash(callback: () => void): () => void {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

// `window.location.hash` is a stable string, so it is safe as a snapshot.
function getHashSnapshot(): string {
  return window.location.hash;
}

export function useRoute(): Route {
  return parseRoute(useSyncExternalStore(subscribeToHash, getHashSnapshot));
}
