// Seed coverage for the Field Guide backlog order 1: every seed line of the
// seven sections of docs/architecture/fieldguide-seed.md that this order
// covers (docs/architecture/practice-spec.md section 1) has one entry id, in
// seed order. The ids are written out here so a renamed, deleted or
// mis-filed entry fails this test instead of quietly losing a symptom.
//
// No seed line of these sections is left over: the only one still missing on
// main was the browser-extension/translator line of DOM and refs, and it is
// written in this order. If a future order must leave a line over, remove its
// id here and add a comment naming the reason and the follow-up task.
import { expect, it } from 'vitest';
import { fieldGuideEntries } from './entries';

const seedEntryIdsByCategory: Record<string, readonly string[]> = {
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

it('has an entry for every seed line of the first seven seed sections', () => {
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
  // The seven sections of the seed this order covers, in seed order.
  expect(Object.keys(seedEntryIdsByCategory)).toEqual([
    'rendering',
    'state',
    'effects',
    'async',
    'lists',
    'dom-refs',
    'forms',
  ]);
});
