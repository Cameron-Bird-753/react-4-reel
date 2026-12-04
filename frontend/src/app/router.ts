// Hash router: docs/architecture/engine-spec.md section 3. The URL holds the
// whole route (`#/...`), so a tab restore or a copied link opens the same page.
import { useSyncExternalStore } from 'react';
import type { TrackId } from '../engine/types';
import { TRACKS } from '../engine/types';

export type ComingSoonPage = 'Field Guide' | 'Concepts' | 'Glossary';

export type Route =
  | { name: 'home' }
  | { name: 'track'; track: TrackId }
  | { name: 'lesson'; id: string }
  | { name: 'coming-soon'; page: ComingSoonPage }
  | { name: 'not-found' };

const COMING_SOON_PAGES: Record<string, ComingSoonPage> = {
  'field-guide': 'Field Guide',
  concepts: 'Concepts',
  glossary: 'Glossary',
};

function isTrackId(value: string): value is TrackId {
  return Object.hasOwn(TRACKS, value);
}

export function parseRoute(path: string): Route {
  const trimmed = path.replace(/^#/, '').replace(/^\/+|\/+$/g, '');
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
      return { name: 'lesson', id: value };
    }
    if ((section === 'field-guide' || section === 'concepts') && value !== '') {
      return { name: 'coming-soon', page: COMING_SOON_PAGES[section] };
    }
  }

  if (segments.length === 1 && Object.hasOwn(COMING_SOON_PAGES, segments[0])) {
    return { name: 'coming-soon', page: COMING_SOON_PAGES[segments[0]] };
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
