// The two b01 variants in one place: the lesson page and the "Cannot read
// properties of undefined" Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './Greeting.good.tsx?raw';
import badSource from './typo-in-key.bad.tsx?raw';
import { Greeting as GoodGreeting } from './Greeting.good';
import { Greeting as BadGreeting } from './typo-in-key.bad';

export const goodGreetingVariant: Variant = {
  id: 'good',
  label: 'reads the saved name',
  kind: 'good',
  summary:
    "Clicking 'Load saved name' reads the saved profile and shows 'Hello, Team Lead! Welcome to the lesson.', because the helper parses the text and reads its name property.",
  Demo: GoodGreeting,
  source: goodSource,
  highlights: [
    {
      lines: [7, 7],
      note: 'the import: one name brought in from another module',
    },
    {
      lines: [11, 11],
      note: 'the helper: one named block with one job, called from the click handler',
    },
    {
      lines: [14, 14],
      note: 'the parsed key: data.name is read from the saved profile',
    },
    {
      lines: [24, 24],
      note: 'the return: the JSX that describes what the component shows',
    },
  ],
};

export const typoInKeyVariant: Variant = {
  id: 'bad-typo-in-key',
  label: 'typo in the key',
  kind: 'bad',
  summary:
    "Clicking 'Load saved name' leaves the greeting unchanged and the Console says Cannot read properties of undefined (reading 'trim'), because the helper reads data.nmae and calls .trim() on undefined.",
  Demo: BadGreeting,
  source: badSource,
};

export const b01Variants: Variant[] = [goodGreetingVariant, typoInKeyVariant];
