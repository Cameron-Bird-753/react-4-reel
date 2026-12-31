// The two r07 variants in one place (docs/architecture/lesson-spec.md section 2
// and docs/architecture/lessons-m11-spec.md section r07): a test reader that
// maps each test line to the UI part it proves, and a test file that passes
// while testing nothing.
import type { Variant } from '../../../engine/types';
import goodSource from './TestReader.good.tsx?raw';
import badSource from './test-that-tests-nothing.bad.tsx?raw';
import { TestReader } from './TestReader.good';
import { TestThatTestsNothing } from './test-that-tests-nothing.bad';

export const goodTestReaderVariant: Variant = {
  id: 'good',
  label: 'test reader',
  kind: 'good',
  summary:
    'A CartPanel and its Testing Library test in one view. Pick a test line and the demo outlines the part of the UI the line acts on or asserts, names it, and says which behaviour the line proves.',
  Demo: TestReader,
  source: goodSource,
  highlights: [
    {
      lines: [24, 29],
      note: 'the outline a clicked test line leaves on the part it proves',
    },
    {
      lines: [49, 94],
      note: 'the live CartPanel: every part a test line can point at runs here, with real roles, labels and text',
    },
    {
      lines: [96, 112],
      note: 'one clickable line per test case, followed by the test fixture text it comes from',
    },
    {
      lines: [117, 124],
      note: 'the mapped behaviour: the test name, what it proves and the outlined part, named',
    },
  ],
};

export const testThatTestsNothingVariant: Variant = {
  id: 'bad-tests-nothing',
  label: 'tests nothing',
  kind: 'bad',
  summary:
    'Three tests that pass without checking what the user sees: one asserts on a mock it set itself, one finds an element by a test id that always exists, and one never awaits an async result. Break the component with the mutation toggle and the simulated test result still passes.',
  Demo: TestThatTestsNothing,
  source: badSource,
  highlights: [
    {
      lines: [12, 59],
      note: 'the component under test; the mutation makes its count and total ignore the items',
    },
    {
      lines: [83, 88],
      note: 'the test fixture that passes: a mock, a test id and an assertion without await',
    },
    {
      lines: [90, 101],
      note: 'the simulated test run and the mutation toggle; after the break the suite still passes',
    },
    {
      lines: [103, 113],
      note: 'the three findings, one per way the test proves nothing',
    },
  ],
};

export const r07Variants: Variant[] = [
  goodTestReaderVariant,
  testThatTestsNothingVariant,
];
