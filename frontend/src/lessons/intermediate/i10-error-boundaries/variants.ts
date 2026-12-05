// The three i10 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m14-spec.md section i10): a boundary
// around every widget with a Try again reset and a handler try/catch, one
// boundary around the whole panel, and a boundary whose widget throws in a
// click handler where the boundary cannot see it.
import type { Variant } from '../../../engine/types';
import goodSource from './SafeWidgets.good.tsx?raw';
import oneBoundarySource from './one-boundary-for-all.bad.tsx?raw';
import missesHandlerSource from './boundary-misses-handler.bad.tsx?raw';
import { SafeWidgets } from './SafeWidgets.good';
import { OneBoundaryForAll } from './one-boundary-for-all.bad';
import { BoundaryMissesHandler } from './boundary-misses-handler.bad';

export const safeWidgetsVariant: Variant = {
  id: 'good',
  label: 'each widget has its own boundary',
  kind: 'good',
  summary:
    'Each widget sits in its own error boundary. Breaking the reactions widget shows a fallback for that widget only, and Try again brings it back. The composer catches the error its click handler throws with try/catch.',
  Demo: SafeWidgets,
  source: goodSource,
  highlights: [
    {
      lines: [18, 46],
      note: 'the boundary class stores the error message and renders the fallback; Try again clears it and remounts the children with a fresh key',
    },
    {
      lines: [63, 72],
      note: 'the reactions widget throws during render once it is broken, which is the kind of error a boundary catches',
    },
    {
      lines: [89, 101],
      note: 'the click handler wraps its own work in try/catch; a boundary would never see this error',
    },
  ],
};

export const oneBoundaryForAllVariant: Variant = {
  id: 'bad-one-boundary-for-all',
  label: 'one boundary for everything',
  kind: 'bad',
  summary:
    'A single error boundary wraps the room header, the reactions and the members. When the reactions widget throws, the fallback replaces the boundary\'s whole subtree, so every widget disappears at once.',
  Demo: OneBoundaryForAll,
  source: oneBoundarySource,
  highlights: [
    {
      lines: [18, 36],
      note: 'bad: this fallback is shared by every widget under the one boundary',
    },
    {
      lines: [57, 68],
      note: 'the reactions widget throws during render once it is broken',
    },
    {
      lines: [93, 97],
      note: 'all three widgets are children of PanelBoundary, so React swaps the whole group for the fallback',
    },
  ],
};

export const boundaryMissesHandlerVariant: Variant = {
  id: 'bad-boundary-misses-handler',
  label: 'the boundary misses a click-handler error',
  kind: 'bad',
  summary:
    'The composer is inside an error boundary, but its onClick handler throws. The fallback never appears: the error escapes the boundary and the demo\'s window error listener shows "Reached window, not the boundary".',
  Demo: BoundaryMissesHandler,
  source: missesHandlerSource,
  highlights: [
    {
      lines: [41, 45],
      note: 'bad: the throw happens in the click handler, after the render, so React has no boundary to unwind to',
    },
    {
      lines: [60, 72],
      note: 'the demo listens for the browser error itself and prevents the default uncaught report',
    },
    {
      lines: [19, 36],
      note: 'the boundary that is supposed to catch the error: its fallback stays empty for this throw',
    },
  ],
};

export const i10Variants: Variant[] = [
  safeWidgetsVariant,
  oneBoundaryForAllVariant,
  boundaryMissesHandlerVariant,
];
