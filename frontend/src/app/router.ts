// Hash router: docs/architecture/engine-spec.md section 3. The URL holds the
// whole route (`#/...`), so a tab restore or a copied link opens the same page.
import { useSyncExternalStore } from 'react';
import type { TrackId } from '../engine/types';
import { TRACKS } from '../engine/types';

export type ComingSoonPage = 'Field Guide';

export type Route =
  | { name: 'home' }
  | { name: 'track'; track: TrackId }
  // `variant` is the `?v=` value of a lesson link; the page keeps it in the
  // URL so a copied link opens the same variant (engine-spec section 10).
  | { name: 'lesson'; id: string; variant?: string }
  | { name: 'concepts' }
  | { name: 'concept'; id: string }
  | { name: 'glossary' }
  | { name: 'coming-soon'; page: ComingSoonPage }
  | { name: 'not-found' };

const COMING_SOON_PAGES: Record<string, ComingSoonPage> = {
  'field-guide': 'Field Guide',
};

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
    if (section === 'concepts' && value !== '') {
      return { name: 'concept', id: value };
    }
    if (section === 'field-guide' && value !== '') {
      return { name: 'coming-soon', page: 'Field Guide' };
    }
  }

  if (segments.length === 1) {
    if (segments[0] === 'glossary') {
      return { name: 'glossary' };
    }
    if (segments[0] === 'concepts') {
      return { name: 'concepts' };
    }
    if (Object.hasOwn(COMING_SOON_PAGES, segments[0])) {
      return { name: 'coming-soon', page: COMING_SOON_PAGES[segments[0]] };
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
