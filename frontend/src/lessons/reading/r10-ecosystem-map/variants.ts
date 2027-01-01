// The two r10 variants in one place (docs/architecture/lesson-spec.md section 2
// and docs/architecture/lessons-m11-spec.md section r10): a clickable map of the
// kinds of package and folder a React code base may contain, and a simulated
// hydration mismatch that shows the server text and the client text differ.
import type { Variant } from '../../../engine/types';
import goodSource from './EcosystemMap.good.tsx?raw';
import badSource from './hydration-mismatch.bad.tsx?raw';
import { EcosystemMap } from './EcosystemMap.good';
import { HydrationMismatch } from './hydration-mismatch.bad';

export const goodEcosystemMapVariant: Variant = {
  id: 'good',
  label: 'ecosystem map',
  kind: 'good',
  summary:
    'A clickable map of the kinds of package and folder a React code base may contain: a build tool, a framework, server rendering, hydration, server components, a router, a state library and a fetching library. Pick a node and read one plain sentence about its job, plus the files, folder names and imports that tell you it is there.',
  Demo: EcosystemMap,
  source: goodSource,
  highlights: [
    {
      lines: [26, 123],
      note: 'one node per kind: a plain sentence about its job and the files, folder names and imports that spot it',
    },
    {
      lines: [166, 170],
      note: 'the selected node lives in state, so the explanation always shows one node at a time',
    },
    {
      lines: [181, 205],
      note: 'the map: nodes grouped by layer, one button per kind, with aria-pressed on the selected one',
    },
    {
      lines: [207, 216],
      note: 'the explanation panel: title, plain sentence and the spot-it list for the selected node',
    },
  ],
};

export const hydrationMismatchVariant: Variant = {
  id: 'bad-hydration-mismatch',
  label: 'hydration mismatch',
  kind: 'bad',
  summary:
    'A simulated server render and client render of the same component that reads the clock: the server HTML says 09:00 and the first client render says 09:01. React\'s hydration warning shows both texts, and the explanation shows why a value read during render differs and how to fix it.',
  Demo: HydrationMismatch,
  source: badSource,
  highlights: [
    {
      lines: [11, 24],
      note: "the React 19 hydration message (#418), shortened: the causes React lists, then the two texts as + and - lines",
    },
    {
      lines: [73, 95],
      note: 'the same component rendered twice: server text at 09:00 beside client text at 09:01, and why they differ',
    },
    {
      lines: [97, 115],
      note: "the warning explained: React compared the texts, regenerates the tree on the client, and the fix reads the time after hydration",
    },
  ],
};

export const r10Variants: Variant[] = [goodEcosystemMapVariant, hydrationMismatchVariant];
