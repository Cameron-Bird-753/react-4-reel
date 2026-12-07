// Seed coverage for the Field Guide backlog (docs/architecture/practice-spec.md
// section 1): every seed line of docs/architecture/fieldguide-seed.md has one
// entry id, in seed order, split by the two orders that write the backlog - the
// first seven seed sections, then the seven later ones. The ids are written out
// here so a renamed, deleted or mis-filed entry fails this test instead of
// quietly losing a symptom.
//
// No seed line is left over. Order 1 wrote the browser-extension/translator line
// of DOM and refs; the lines of order 2 were already written by the Field Guide
// steps of the lesson tasks before this order ran, so the list below only
// records them. If a future order must leave a line over, remove its id here and
// add a comment naming the reason and the follow-up task.
import { expect, it } from 'vitest';
import { fieldGuideEntries } from './entries';

type SeedEntryIdsByCategory = Record<string, readonly string[]>;

const orderOneSeedEntryIdsByCategory: SeedEntryIdsByCategory = {
  rendering: [
    'value-one-step-behind',
    'renders-twice-in-dev',
    'random-values-every-render',
    'too-many-re-renders',
    'nothing-updates-after-change',
    'zero-on-screen',
    'subtree-resets-focus-lost',
  ],
  state: [
    'two-places-different-values',
    'state-leaks-wrong-item',
    'reset-or-persist-wrong',
    'nested-object-loses-fields',
    'derived-value-out-of-sync',
  ],
  effects: [
    'clock-runs-faster',
    'handler-fires-many-times',
    'effect-runs-every-render',
    'effect-uses-old-value',
    'late-update-after-unmount',
    'effect-for-a-calculation',
    'analytics-sent-twice',
  ],
  async: [
    'old-results-appear',
    'spinner-never-stops',
    'same-request-many-times',
    'data-flashes-then-disappears',
    'await-in-useeffect',
    'optimistic-not-rolled-back',
  ],
  lists: [
    'typed-text-jumps-row',
    'missing-key-warning',
    'duplicate-key-items-vanish',
    'whole-list-flashes',
  ],
  'dom-refs': [
    'dom-change-undone',
    'removechild-crash',
    'ref-current-is-null',
    'widget-breaks-on-rerender',
    'browser-extension-breaks-page',
  ],
  forms: [
    'input-wont-type',
    'uncontrolled-to-controlled',
    'page-reloads-on-submit',
    'number-input-gives-string',
  ],
};

const orderTwoSeedEntryIdsByCategory: SeedEntryIdsByCategory = {
  a11y: [
    'cant-reach-with-tab',
    'screen-reader-says-nothing',
    'focus-lost-after-close',
    'focus-outline-gone',
    'input-without-label',
  ],
  context: ['everything-rerenders-when-typing', 'value-is-default'],
  performance: [
    'typing-feels-slow',
    'memo-does-not-help',
    'huge-list-slow',
    'memory-grows',
  ],
  errors: [
    'whole-page-blank',
    'boundary-does-not-catch',
    'hooks-count-changed',
    'objects-not-valid-child',
    'cannot-read-properties-of-undefined',
  ],
  typescript: [
    'ts-happy-app-crashes',
    'event-handler-type-errors',
    'impossible-state-reachable',
  ],
  security: ['script-runs-from-user-text', 'secret-visible-in-browser'],
  'react-19': [
    'forwardref-everywhere',
    'render-is-not-a-function',
    'proptypes-defaultprops-ignored',
    'effects-run-twice-after-upgrade',
  ],
};

function expectSeedCoverage(seedEntryIdsByCategory: SeedEntryIdsByCategory): void {
  const entries = new Map(fieldGuideEntries.map((entry) => [entry.id, entry]));
  const listed: string[] = [];
  const missing: string[] = [];
  const wrongCategory: string[] = [];

  for (const [category, ids] of Object.entries(seedEntryIdsByCategory)) {
    for (const id of ids) {
      const entry = entries.get(id);
      if (!entry) {
        missing.push(id);
      } else if (entry.category !== category) {
        wrongCategory.push(`${id}: ${entry.category} (expected ${category})`);
      }
      listed.push(id);
    }
  }

  expect(missing).toEqual([]);
  expect(wrongCategory).toEqual([]);
  expect(listed).toHaveLength(new Set(listed).size);
}

it('has an entry for every seed line of the first seven seed sections', () => {
  expectSeedCoverage(orderOneSeedEntryIdsByCategory);
  // The seven sections of the seed this order covers, in seed order.
  expect(Object.keys(orderOneSeedEntryIdsByCategory)).toEqual([
    'rendering',
    'state',
    'effects',
    'async',
    'lists',
    'dom-refs',
    'forms',
  ]);
});

it('has an entry for every seed line of the seven later seed sections', () => {
  expectSeedCoverage(orderTwoSeedEntryIdsByCategory);
  // The seven sections of the seed this order covers, in seed order.
  expect(Object.keys(orderTwoSeedEntryIdsByCategory)).toEqual([
    'a11y',
    'context',
    'performance',
    'errors',
    'typescript',
    'security',
    'react-19',
  ]);
});
