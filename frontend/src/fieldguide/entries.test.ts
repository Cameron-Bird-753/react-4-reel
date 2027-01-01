import { expect, it } from 'vitest';
import { lessons } from '../lessons';
import {
  ENTRY_CATEGORIES,
  buildEntryRegistry,
  entryRegistryProblems,
  fieldGuideEntries,
  validateEntry,
  validateEntryFile,
} from './entries';
import type { FieldGuideEntry } from './entries';
import {
  blankPageEntry,
  clockEntry,
  fixtureEntries,
  fixtureLessons,
} from './__fixtures__/fieldGuideFixtures';

const registeredLessonIds = lessons.map((lesson) => lesson.id);
const fixtureLessonIds = fixtureLessons.map((lesson) => lesson.id);

it('has no registry problems in the registered entry folder', () => {
  expect(entryRegistryProblems).toEqual([]);
});

it('registers the b18 and b17 effect entries, the b01/b06/b07 error entries, the b02/b03/b05/b09/b12/r02 state entries, the i01 props-copied state entry, the i02 effect-for-a-calculation entry, the b04/b19/i03 async entries, the b07/b10/b12 rendering entries, the b11 and i04 DOM entries, the b08, r03 and i05 TypeScript entries, the b13 forms entries, the b14 and i04 accessibility entries, the b15 lists entries, the b16 rendering and state entries, the b20 error and rendering entries and the r04 security entries, the i09 performance memory entry, the a02 performance memo and huge-list entries, the a05 typing-feels-slow entry, the a06 suspends-forever entry, the a07 optimistic-not-rolled-back entry, the a08 widgets-disagree-mid-update entry, the i10 whole-page blank and boundary-does-not-catch error entries, the i11 layout-flicker rendering entry, the a10 forwardref-everywhere React 19 entry, the a11 analytics, effects-run-twice, proptypes/defaultProps and legacy-root React 19 entries, the r07 test-passes-tests-nothing testing entry the r10 hydration-mismatch rendering entry and the five performance entries of the Optimisation track', () => {
  const ids = fieldGuideEntries.map((entry) => entry.id).sort();

  expect(ids).toEqual([
    'analytics-sent-twice',
    'await-in-useeffect',
    'boundary-does-not-catch',
    'browser-extension-breaks-page',
    'callback-old-value',
    'cannot-read-properties-of-undefined',
    'cant-reach-with-tab',
    'clock-runs-faster',
    'copy-changes-original',
    'data-flashes-then-disappears',
    'derived-value-out-of-sync',
    'dom-change-undone',
    'duplicate-key-items-vanish',
    'effect-for-a-calculation',
    'effect-runs-every-render',
    'effect-uses-old-value',
    'effects-run-twice-after-upgrade',
    'event-handler-type-errors',
    'everything-rerenders-when-typing',
    'focus-lost-after-close',
    'focus-outline-gone',
    'forwardref-everywhere',
    'function-shows-old-value',
    'handler-fires-many-times',
    'hooks-count-changed',
    'huge-list-slow',
    'hydration-mismatch',
    'impossible-state-reachable',
    'input-without-label',
    'input-wont-type',
    'late-update-after-unmount',
    'layout-flicker',
    'memo-does-not-help',
    'memory-grows',
    'missing-key-warning',
    'nested-object-loses-fields',
    'nothing-updates-after-change',
    'number-input-gives-string',
    'objects-not-valid-child',
    'old-results-appear',
    'optimistic-not-rolled-back',
    'page-reloads-on-submit',
    'props-copied-into-state',
    'proptypes-defaultprops-ignored',
    'random-values-every-render',
    'ref-current-is-null',
    'removechild-crash',
    'render-is-not-a-function',
    'renders-twice-in-dev',
    'reset-or-persist-wrong',
    'same-request-many-times',
    'screen-reader-says-nothing',
    'script-runs-from-user-text',
    'secret-visible-in-browser',
    'slow-although-memoised',
    'spinner-never-stops',
    'stack-trace-reading',
    'state-leaks-wrong-item',
    'subtree-resets-focus-lost',
    'suspends-forever',
    'test-passes-tests-nothing',
    'too-many-re-renders',
    'ts-happy-app-crashes',
    'two-displays-disagree',
    'two-places-different-values',
    'typed-text-jumps-row',
    'typing-feels-slow',
    'typing-renders-page',
    'uncontrolled-to-controlled',
    'usecallback-no-effect',
    'usememo-recalculates',
    'value-is-default',
    'value-one-step-behind',
    'whole-list-flashes',
    'whole-page-blank',
    'widget-breaks-on-rerender',
    'widgets-disagree-mid-update',
    'zero-on-screen',
  ]);
  for (const entry of fieldGuideEntries.filter((candidate) => candidate.category === 'effects')) {
    expect(
      entry.lessons.some(
        (lessonId) =>
          lessonId === 'b18' || lessonId === 'b17' || lessonId === 'i02' || lessonId === 'a11',
      ),
    ).toBe(true);
  }
  expect(fieldGuideEntries.find((entry) => entry.id === 'clock-runs-faster')?.demo).toBeDefined();
  const memoryEntry = fieldGuideEntries.find((entry) => entry.id === 'memory-grows');
  expect(memoryEntry?.category).toBe('performance');
  expect(memoryEntry?.lessons).toEqual(['b18', 'i09']);
  expect(memoryEntry?.causes).toHaveLength(2);
  expect(memoryEntry?.demo).toBeUndefined();
  expect(memoryEntry?.concepts).toEqual(['ownership', 'effects-sync']);
  const memoHelpEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'memo-does-not-help',
  );
  expect(memoHelpEntry?.category).toBe('performance');
  expect(memoHelpEntry?.lessons).toEqual(['a02', 'a12']);
  expect(memoHelpEntry?.causes).toHaveLength(2);
  expect(memoHelpEntry?.demo?.good.id).toBe('good');
  expect(memoHelpEntry?.demo?.bad.id).toBe('memo-new-props');
  expect(memoHelpEntry?.concepts).toEqual(['identity']);
  const hugeListEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'huge-list-slow',
  );
  expect(hugeListEntry?.category).toBe('performance');
  expect(hugeListEntry?.lessons).toEqual(['a02']);
  expect(hugeListEntry?.causes).toHaveLength(2);
  expect(hugeListEntry?.demo).toBeUndefined();
  const typingFeelsSlowEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'typing-feels-slow',
  );
  expect(typingFeelsSlowEntry?.category).toBe('performance');
  expect(typingFeelsSlowEntry?.lessons).toEqual(['a05', 'a12']);
  expect(typingFeelsSlowEntry?.causes).toHaveLength(2);
  expect(typingFeelsSlowEntry?.demo?.good.id).toBe('good');
  expect(typingFeelsSlowEntry?.demo?.bad.id).toBe('blocking-filter');
  expect(typingFeelsSlowEntry?.concepts).toEqual([]);
  const suspendsForeverEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'suspends-forever',
  );
  expect(suspendsForeverEntry?.plainSymptom).toBe('Loading never ends with Suspense');
  expect(suspendsForeverEntry?.category).toBe('async');
  expect(suspendsForeverEntry?.lessons).toEqual(['a06', 'a12']);
  expect(suspendsForeverEntry?.causes).toHaveLength(1);
  expect(suspendsForeverEntry?.demo).toBeUndefined();
  expect(suspendsForeverEntry?.concepts).toEqual(['async-order']);
  const optimisticEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'optimistic-not-rolled-back',
  );
  expect(optimisticEntry?.category).toBe('async');
  expect(optimisticEntry?.plainSymptom).toBe(
    'The new name stays after a failed save',
  );
  expect(optimisticEntry?.lessons).toEqual(['a07', 'a12']);
  expect(optimisticEntry?.causes).toHaveLength(1);
  expect(optimisticEntry?.demo?.good.id).toBe('good');
  expect(optimisticEntry?.demo?.bad.id).toBe('optimistic-no-rollback');
  expect(optimisticEntry?.concepts).toEqual(['async-order']);
  const disagreeEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'widgets-disagree-mid-update',
  );
  expect(disagreeEntry?.category).toBe('state');
  expect(disagreeEntry?.plainSymptom).toBe(
    'Two widgets show different values for a moment',
  );
  expect(disagreeEntry?.lessons).toEqual(['a08', 'a12']);
  expect(disagreeEntry?.causes).toHaveLength(1);
  expect(disagreeEntry?.demo?.good.id).toBe('good');
  expect(disagreeEntry?.demo?.bad.id).toBe('effect-copy-of-store');
  expect(disagreeEntry?.concepts).toEqual(['ownership']);
  const handlerEntry = fieldGuideEntries.find((entry) => entry.id === 'handler-fires-many-times');
  expect(handlerEntry?.lessons).toContain('b18');
  expect(handlerEntry?.lessons).toContain('i09');
  expect(handlerEntry?.lessons).toContain('i12');
  const layoutFlickerEntry = fieldGuideEntries.find((entry) => entry.id === 'layout-flicker');
  expect(layoutFlickerEntry?.plainSymptom).toBe(
    'Something jumps or flickers right after it appears',
  );
  expect(layoutFlickerEntry?.category).toBe('rendering');
  expect(layoutFlickerEntry?.lessons).toEqual(['i11']);
  expect(layoutFlickerEntry?.causes).toHaveLength(2);
  expect(layoutFlickerEntry?.demo).toBeDefined();
  expect(layoutFlickerEntry?.demo?.bad.id).toBe('bad-measure-in-effect');
  expect(layoutFlickerEntry?.concepts).toEqual(['effects-sync']);
  const everyRenderEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'effect-runs-every-render',
  );
  expect(everyRenderEntry?.category).toBe('effects');
  expect(everyRenderEntry?.lessons).toEqual(['b17']);
  expect(everyRenderEntry?.causes).toHaveLength(2);
  expect(everyRenderEntry?.demo).toBeDefined();
  const oldEffectValueEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'effect-uses-old-value',
  );
  expect(oldEffectValueEntry?.category).toBe('effects');
  expect(oldEffectValueEntry?.lessons).toEqual(['b17']);
  expect(oldEffectValueEntry?.causes).toHaveLength(2);
  expect(oldEffectValueEntry?.demo).toBeDefined();
  const errorEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'cannot-read-properties-of-undefined',
  );
  expect(errorEntry?.category).toBe('errors');
  expect(errorEntry?.lessons).toContain('b01');
  expect(errorEntry?.lessons).toContain('b06');
  expect(errorEntry?.demo).toBeDefined();
  const blankEntry = fieldGuideEntries.find((entry) => entry.id === 'whole-page-blank');
  expect(blankEntry?.category).toBe('errors');
  expect(blankEntry?.lessons).toEqual(['i10', 'i12', 'r12']);
  expect(blankEntry?.causes).toHaveLength(2);
  expect(blankEntry?.demo).toBeDefined();
  expect(blankEntry?.demo?.bad.id).toBe('bad-one-boundary-for-all');
  const boundaryMissEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'boundary-does-not-catch',
  );
  expect(boundaryMissEntry?.category).toBe('errors');
  expect(boundaryMissEntry?.lessons).toEqual(['i10']);
  expect(boundaryMissEntry?.causes).toHaveLength(2);
  expect(boundaryMissEntry?.demo).toBeUndefined();
  const stackTraceEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'stack-trace-reading',
  );
  expect(stackTraceEntry?.category).toBe('errors');
  expect(stackTraceEntry?.lessons).toContain('b06');
  expect(stackTraceEntry?.lessons).toContain('r09');
  expect(stackTraceEntry?.causes).toHaveLength(1);
  expect(stackTraceEntry?.demo).toBeDefined();
  const copyEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'copy-changes-original',
  );
  expect(copyEntry?.category).toBe('state');
  expect(copyEntry?.lessons).toContain('b02');
  expect(copyEntry?.causes).toHaveLength(2);
  expect(copyEntry?.demo).toBeDefined();
  const oldValueEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'function-shows-old-value',
  );
  expect(oldValueEntry?.category).toBe('state');
  expect(oldValueEntry?.lessons).toContain('b03');
  expect(oldValueEntry?.causes).toHaveLength(1);
  expect(oldValueEntry?.demo).toBeDefined();
  const asyncEntry = fieldGuideEntries.find((entry) => entry.id === 'old-results-appear');
  expect(asyncEntry?.category).toBe('async');
  expect(asyncEntry?.lessons).toContain('b04');
  expect(asyncEntry?.lessons).toContain('b19');
  expect(asyncEntry?.causes).toHaveLength(1);
  expect(asyncEntry?.demo).toBeDefined();
  const lateUpdateEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'late-update-after-unmount',
  );
  expect(lateUpdateEntry?.category).toBe('effects');
  expect(lateUpdateEntry?.lessons).toContain('b18');
  expect(lateUpdateEntry?.lessons).toContain('b19');
  const spinnerEntry = fieldGuideEntries.find((entry) => entry.id === 'spinner-never-stops');
  expect(spinnerEntry?.category).toBe('async');
  expect(spinnerEntry?.lessons).toEqual(['b19']);
  expect(spinnerEntry?.causes).toHaveLength(1);
  expect(spinnerEntry?.demo).toBeUndefined();
  const sameRequestEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'same-request-many-times',
  );
  expect(sameRequestEntry?.category).toBe('async');
  expect(sameRequestEntry?.lessons).toEqual(['b19', 'i03']);
  expect(sameRequestEntry?.causes).toHaveLength(2);
  expect(sameRequestEntry?.demo).toBeUndefined();
  const awaitEntry = fieldGuideEntries.find((entry) => entry.id === 'await-in-useeffect');
  expect(awaitEntry?.category).toBe('async');
  expect(awaitEntry?.lessons).toEqual(['b19']);
  expect(awaitEntry?.causes).toHaveLength(1);
  expect(awaitEntry?.demo).toBeUndefined();
  const dataFlashesEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'data-flashes-then-disappears',
  );
  expect(dataFlashesEntry?.category).toBe('async');
  expect(dataFlashesEntry?.lessons).toEqual(['b19']);
  expect(dataFlashesEntry?.causes).toHaveLength(2);
  expect(dataFlashesEntry?.demo).toBeUndefined();
  const driftEntry = fieldGuideEntries.find((entry) => entry.id === 'two-displays-disagree');
  expect(driftEntry?.category).toBe('state');
  expect(driftEntry?.lessons).toContain('b05');
  expect(driftEntry?.causes).toHaveLength(1);
  expect(driftEntry?.demo).toBeDefined();
  const hooksEntry = fieldGuideEntries.find((entry) => entry.id === 'hooks-count-changed');
  expect(hooksEntry?.category).toBe('errors');
  expect(hooksEntry?.lessons).toContain('b07');
  expect(hooksEntry?.lessons).toContain('i12');
  expect(hooksEntry?.causes).toHaveLength(2);
  expect(hooksEntry?.demo).toBeDefined();
  const zeroEntry = fieldGuideEntries.find((entry) => entry.id === 'zero-on-screen');
  expect(zeroEntry?.category).toBe('rendering');
  expect(zeroEntry?.lessons).toContain('b07');
  expect(zeroEntry?.lessons).toContain('b20');
  expect(zeroEntry?.causes).toHaveLength(1);
  expect(zeroEntry?.demo).toBeDefined();
  const objectsEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'objects-not-valid-child',
  );
  expect(objectsEntry?.category).toBe('errors');
  expect(objectsEntry?.lessons).toEqual(['b20']);
  expect(objectsEntry?.causes).toHaveLength(2);
  expect(objectsEntry?.demo).toBeUndefined();
  const loopEntry = fieldGuideEntries.find((entry) => entry.id === 'too-many-re-renders');
  expect(loopEntry?.category).toBe('rendering');
  expect(loopEntry?.lessons).toEqual(['b20']);
  expect(loopEntry?.causes).toHaveLength(2);
  expect(loopEntry?.demo).toBeUndefined();
  const typescriptEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'ts-happy-app-crashes',
  );
  expect(typescriptEntry?.category).toBe('typescript');
  expect(typescriptEntry?.lessons).toContain('b08');
  expect(typescriptEntry?.lessons).toContain('r03');
  expect(typescriptEntry?.causes).toHaveLength(3);
  expect(typescriptEntry?.demo).toBeDefined();
  const handlerTypeEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'event-handler-type-errors',
  );
  expect(handlerTypeEntry?.category).toBe('typescript');
  expect(handlerTypeEntry?.lessons).toEqual(['r03']);
  expect(handlerTypeEntry?.causes).toHaveLength(2);
  expect(handlerTypeEntry?.demo).toBeUndefined();
  const impossibleStateEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'impossible-state-reachable',
  );
  expect(impossibleStateEntry?.category).toBe('typescript');
  expect(impossibleStateEntry?.lessons).toEqual(['r03', 'i05']);
  expect(impossibleStateEntry?.causes).toHaveLength(2);
  expect(impossibleStateEntry?.demo).toBeDefined();
  const scriptEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'script-runs-from-user-text',
  );
  expect(scriptEntry?.category).toBe('security');
  expect(scriptEntry?.lessons).toEqual(['r04', 'r12']);
  expect(scriptEntry?.causes).toHaveLength(2);
  expect(scriptEntry?.demo).toBeDefined();
  const secretEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'secret-visible-in-browser',
  );
  expect(secretEntry?.category).toBe('security');
  expect(secretEntry?.lessons).toEqual(['r04']);
  expect(secretEntry?.causes).toHaveLength(2);
  expect(secretEntry?.demo).toBeUndefined();
  expect(fieldGuideEntries.filter((entry) => entry.category === 'security')).toHaveLength(2);
  expect(driftEntry?.lessons).toContain('b09');
  const twoValuesEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'two-places-different-values',
  );
  expect(twoValuesEntry?.category).toBe('state');
  expect(twoValuesEntry?.lessons).toContain('b09');
  expect(twoValuesEntry?.lessons).toContain('i01');
  expect(twoValuesEntry?.causes).toHaveLength(1);
  expect(twoValuesEntry?.demo).toBeDefined();
  const propsCopiedEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'props-copied-into-state',
  );
  expect(propsCopiedEntry?.category).toBe('state');
  expect(propsCopiedEntry?.lessons).toEqual(['i01']);
  expect(propsCopiedEntry?.causes).toHaveLength(1);
  expect(propsCopiedEntry?.demo).toBeDefined();
  expect(propsCopiedEntry?.concepts).toEqual(['ownership', 'data-flow']);
  const contextDefaultEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'value-is-default',
  );
  expect(contextDefaultEntry?.category).toBe('context');
  expect(contextDefaultEntry?.lessons).toEqual(['i06']);
  expect(contextDefaultEntry?.causes).toHaveLength(1);
  expect(contextDefaultEntry?.demo).toBeDefined();
  expect(contextDefaultEntry?.concepts).toEqual(['data-flow']);
  const contextRerenderEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'everything-rerenders-when-typing',
  );
  expect(contextRerenderEntry?.category).toBe('context');
  expect(contextRerenderEntry?.lessons).toEqual(['i07', 'i12', 'r12']);
  expect(contextRerenderEntry?.causes).toHaveLength(2);
  expect(contextRerenderEntry?.demo).toBeDefined();
  expect(contextRerenderEntry?.concepts).toEqual(['identity']);
  const doubleRenderEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'renders-twice-in-dev',
  );
  expect(doubleRenderEntry?.category).toBe('rendering');
  expect(doubleRenderEntry?.lessons).toContain('b10');
  expect(doubleRenderEntry?.causes).toHaveLength(2);
  const randomEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'random-values-every-render',
  );
  expect(randomEntry?.category).toBe('rendering');
  expect(randomEntry?.lessons).toContain('b10');
  expect(randomEntry?.causes).toHaveLength(1);
  expect(randomEntry?.demo).toBeDefined();
  const domChangeEntry = fieldGuideEntries.find((entry) => entry.id === 'dom-change-undone');
  expect(domChangeEntry?.category).toBe('dom-refs');
  expect(domChangeEntry?.lessons).toContain('b11');
  expect(domChangeEntry?.lessons).toContain('a10');
  expect(domChangeEntry?.causes).toHaveLength(2);
  expect(domChangeEntry?.demo).toBeDefined();
  const forwardRefEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'forwardref-everywhere',
  );
  expect(forwardRefEntry?.category).toBe('react-19');
  expect(forwardRefEntry?.lessons).toEqual(['a10']);
  expect(forwardRefEntry?.causes).toHaveLength(2);
  expect(forwardRefEntry?.demo).toBeUndefined();
  expect(forwardRefEntry?.concepts).toEqual(['semantic-dom']);
  const removeChildEntry = fieldGuideEntries.find((entry) => entry.id === 'removechild-crash');
  expect(removeChildEntry?.category).toBe('dom-refs');
  expect(removeChildEntry?.lessons).toContain('b11');
  expect(removeChildEntry?.causes).toHaveLength(2);
  expect(removeChildEntry?.demo).toBeUndefined();
  const refNullEntry = fieldGuideEntries.find((entry) => entry.id === 'ref-current-is-null');
  expect(refNullEntry?.category).toBe('dom-refs');
  expect(refNullEntry?.lessons).toEqual(['i04']);
  expect(refNullEntry?.causes).toHaveLength(2);
  expect(refNullEntry?.demo).toBeDefined();
  const widgetEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'widget-breaks-on-rerender',
  );
  expect(widgetEntry?.category).toBe('dom-refs');
  expect(widgetEntry?.lessons).toEqual(['i04']);
  expect(widgetEntry?.causes).toHaveLength(2);
  expect(widgetEntry?.demo).toBeUndefined();
  const oneStepEntry = fieldGuideEntries.find((entry) => entry.id === 'value-one-step-behind');
  expect(oneStepEntry?.category).toBe('rendering');
  expect(oneStepEntry?.lessons).toContain('b12');
  expect(oneStepEntry?.causes).toHaveLength(2);
  expect(oneStepEntry?.demo).toBeDefined();
  const noUpdateEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'nothing-updates-after-change',
  );
  expect(noUpdateEntry?.category).toBe('rendering');
  expect(noUpdateEntry?.lessons).toContain('b12');
  expect(noUpdateEntry?.causes).toHaveLength(2);
  expect(noUpdateEntry?.demo).toBeDefined();
  const nestedEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'nested-object-loses-fields',
  );
  expect(nestedEntry?.category).toBe('state');
  expect(nestedEntry?.lessons).toContain('b12');
  expect(nestedEntry?.causes).toHaveLength(2);
  expect(nestedEntry?.demo).toBeUndefined();
  const derivedEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'derived-value-out-of-sync',
  );
  expect(derivedEntry?.category).toBe('state');
  expect(derivedEntry?.lessons).toEqual(['r02', 'i02', 'i12', 'r12']);
  expect(derivedEntry?.causes).toHaveLength(1);
  expect(derivedEntry?.demo).toBeDefined();
  expect(derivedEntry?.concepts).toEqual(['pure-render', 'effects-sync']);
  const effectCalculationEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'effect-for-a-calculation',
  );
  expect(effectCalculationEntry?.category).toBe('effects');
  expect(effectCalculationEntry?.lessons).toEqual(['i02']);
  expect(effectCalculationEntry?.causes).toHaveLength(2);
  expect(effectCalculationEntry?.demo).toBeDefined();
  expect(effectCalculationEntry?.concepts).toEqual(['pure-render', 'effects-sync']);
  const inputEntry = fieldGuideEntries.find((entry) => entry.id === 'input-wont-type');
  expect(inputEntry?.category).toBe('forms');
  expect(inputEntry?.lessons).toContain('b13');
  expect(inputEntry?.causes).toHaveLength(1);
  expect(inputEntry?.demo).toBeDefined();
  const uncontrolledEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'uncontrolled-to-controlled',
  );
  expect(uncontrolledEntry?.category).toBe('forms');
  expect(uncontrolledEntry?.lessons).toContain('b13');
  expect(uncontrolledEntry?.causes).toHaveLength(1);
  expect(uncontrolledEntry?.demo).toBeUndefined();
  const reloadEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'page-reloads-on-submit',
  );
  expect(reloadEntry?.category).toBe('forms');
  expect(reloadEntry?.lessons).toContain('b13');
  expect(reloadEntry?.lessons).toContain('a07');
  expect(reloadEntry?.causes).toHaveLength(1);
  expect(reloadEntry?.demo).toBeUndefined();
  expect(reloadEntry?.versions?.newIn19).toBe(true);
  const stringEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'number-input-gives-string',
  );
  expect(stringEntry?.category).toBe('forms');
  expect(stringEntry?.lessons).toContain('b13');
  expect(stringEntry?.causes).toHaveLength(1);
  expect(stringEntry?.demo).toBeDefined();
  const a11yEntries = fieldGuideEntries.filter((entry) => entry.category === 'a11y');
  expect(a11yEntries).toHaveLength(5);
  for (const entry of a11yEntries.filter(
    (candidate) => candidate.id !== 'focus-lost-after-close',
  )) {
    expect(entry.lessons).toContain('b14');
    expect(entry.causes).toHaveLength(1);
  }
  const focusLostEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'focus-lost-after-close',
  );
  expect(focusLostEntry?.category).toBe('a11y');
  expect(focusLostEntry?.lessons).toEqual(['i04', 'i12', 'a09']);
  expect(focusLostEntry?.causes).toHaveLength(2);
  expect(focusLostEntry?.demo).toBeUndefined();
  const tabEntry = fieldGuideEntries.find((entry) => entry.id === 'cant-reach-with-tab');
  expect(tabEntry?.plainSymptom).toBe("Can't reach a button with Tab");
  expect(tabEntry?.demo).toBeDefined();
  const screenReaderEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'screen-reader-says-nothing',
  );
  expect(screenReaderEntry?.demo).toBeUndefined();
  const outlineEntry = fieldGuideEntries.find((entry) => entry.id === 'focus-outline-gone');
  expect(outlineEntry?.demo).toBeUndefined();
  const labelEntry = fieldGuideEntries.find((entry) => entry.id === 'input-without-label');
  expect(labelEntry?.demo).toBeUndefined();
  const listEntries = fieldGuideEntries.filter((entry) => entry.category === 'lists');
  expect(listEntries).toHaveLength(4);
  for (const entry of listEntries) {
    expect(entry.lessons).toContain('b15');
  }
  const jumpsEntry = fieldGuideEntries.find((entry) => entry.id === 'typed-text-jumps-row');
  expect(jumpsEntry?.plainSymptom).toBe('Typed text jumps to another row');
  expect(jumpsEntry?.causes).toHaveLength(1);
  expect(jumpsEntry?.demo).toBeDefined();
  const missingKeyEntry = fieldGuideEntries.find((entry) => entry.id === 'missing-key-warning');
  expect(missingKeyEntry?.plainSymptom).toBe('Missing key warning');
  expect(missingKeyEntry?.causes).toHaveLength(2);
  expect(missingKeyEntry?.demo).toBeDefined();
  const duplicateKeyEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'duplicate-key-items-vanish',
  );
  expect(duplicateKeyEntry?.causes).toHaveLength(1);
  expect(duplicateKeyEntry?.demo).toBeUndefined();
  const flashesEntry = fieldGuideEntries.find((entry) => entry.id === 'whole-list-flashes');
  expect(flashesEntry?.causes).toHaveLength(1);
  expect(flashesEntry?.demo).toBeUndefined();
  const leakEntry = fieldGuideEntries.find((entry) => entry.id === 'state-leaks-wrong-item');
  expect(leakEntry?.category).toBe('state');
  expect(leakEntry?.lessons).toContain('b15');
  expect(leakEntry?.causes).toHaveLength(2);
  expect(leakEntry?.demo).toBeUndefined();
  const focusEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'subtree-resets-focus-lost',
  );
  expect(focusEntry?.category).toBe('rendering');
  expect(focusEntry?.lessons).toContain('b16');
  expect(focusEntry?.causes).toHaveLength(1);
  expect(focusEntry?.demo).toBeDefined();
  const resetEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'reset-or-persist-wrong',
  );
  expect(resetEntry?.category).toBe('state');
  expect(resetEntry?.lessons).toContain('b16');
  expect(resetEntry?.causes).toHaveLength(2);
  expect(resetEntry?.demo).toBeDefined();
  const analyticsEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'analytics-sent-twice',
  );
  expect(analyticsEntry?.category).toBe('effects');
  expect(analyticsEntry?.plainSymptom).toBe(
    'Analytics or a log is sent twice in development',
  );
  expect(analyticsEntry?.lessons).toEqual(['a11', 'a12']);
  expect(analyticsEntry?.causes).toHaveLength(2);
  expect(analyticsEntry?.demo).toBeUndefined();
  expect(analyticsEntry?.concepts).toEqual(['effects-sync']);
  const effectsTwiceEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'effects-run-twice-after-upgrade',
  );
  expect(effectsTwiceEntry?.category).toBe('react-19');
  expect(effectsTwiceEntry?.plainSymptom).toBe('Effects run twice after upgrading');
  expect(effectsTwiceEntry?.lessons).toEqual(['a11']);
  expect(effectsTwiceEntry?.causes).toHaveLength(2);
  expect(effectsTwiceEntry?.demo?.good.id).toBe('good');
  expect(effectsTwiceEntry?.demo?.bad.id).toBe('effect-not-idempotent');
  expect(effectsTwiceEntry?.concepts).toEqual(['effects-sync']);
  const defaultPropsEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'proptypes-defaultprops-ignored',
  );
  expect(defaultPropsEntry?.category).toBe('react-19');
  expect(defaultPropsEntry?.plainSymptom).toBe(
    'propTypes and defaultProps on function components ignored',
  );
  expect(defaultPropsEntry?.lessons).toEqual(['a11']);
  expect(defaultPropsEntry?.causes).toHaveLength(2);
  expect(defaultPropsEntry?.demo).toBeUndefined();
  expect(defaultPropsEntry?.concepts).toEqual(['data-flow']);
  const legacyRootEntry = fieldGuideEntries.find(
    (entry) => entry.id === 'render-is-not-a-function',
  );
  expect(legacyRootEntry?.category).toBe('react-19');
  expect(legacyRootEntry?.plainSymptom).toBe('ReactDOM.render is not a function');
  expect(legacyRootEntry?.lessons).toEqual(['a11']);
  expect(legacyRootEntry?.causes).toHaveLength(2);
  expect(legacyRootEntry?.demo).toBeUndefined();
  expect(legacyRootEntry?.concepts).toEqual(['ownership']);
  expect(legacyRootEntry?.versions?.newIn19).toBe(true);
});

it('links the r05 review lesson from the five entries its checklist demonstrates', () => {
  for (const id of [
    'late-update-after-unmount',
    'old-results-appear',
    'typed-text-jumps-row',
    'cant-reach-with-tab',
    'ts-happy-app-crashes',
  ]) {
    const entry = fieldGuideEntries.find((candidate) => candidate.id === id);
    expect(entry?.lessons).toContain('r05');
  }
});

it('lists the Security category for the r04 entries', () => {
  expect(ENTRY_CATEGORIES.security).toBe('Security');
  expect(Object.values(ENTRY_CATEGORIES)).toContain('Security');

  for (const entry of fieldGuideEntries.filter((candidate) => candidate.category === 'security')) {
    expect(Object.values(ENTRY_CATEGORIES)).toContain(ENTRY_CATEGORIES[entry.category]);
  }
});

it('lists the Testing category for the r07 entry', () => {
  expect(ENTRY_CATEGORIES.testing).toBe('Testing');
  expect(Object.values(ENTRY_CATEGORIES)).toContain('Testing');

  const entry = fieldGuideEntries.find(
    (candidate) => candidate.id === 'test-passes-tests-nothing',
  );
  expect(entry?.category).toBe('testing');
  expect(entry?.lessons).toEqual(['r07']);
  expect(entry?.concepts).toEqual(['semantic-dom']);
  expect(entry?.causes).toHaveLength(3);
  expect(entry?.demo?.good.id).toBe('good');
  expect(entry?.demo?.bad.id).toBe('bad-tests-nothing');
});

it('lists the r10 hydration-mismatch rendering entry', () => {
  const entry = fieldGuideEntries.find(
    (candidate) => candidate.id === 'hydration-mismatch',
  );
  expect(entry?.category).toBe('rendering');
  expect(entry?.plainSymptom).toBe('Text flickers or a warning about server and client text');
  expect(entry?.lessons).toEqual(['r10']);
  expect(entry?.concepts).toEqual(['pure-render', 'effects-sync']);
  expect(entry?.causes.length).toBeGreaterThanOrEqual(2);
  for (const cause of entry?.causes ?? []) {
    expect(cause.howToConfirm.length).toBeGreaterThan(0);
    expect(cause.fix.trim()).not.toBe('');
  }
});

it('links the r12 capstone from the ten entries its seeded issues demonstrate', () => {
  for (const id of [
    'two-places-different-values',
    'clock-runs-faster',
    'old-results-appear',
    'typed-text-jumps-row',
    'cant-reach-with-tab',
    'everything-rerenders-when-typing',
    'ts-happy-app-crashes',
    'script-runs-from-user-text',
    'whole-page-blank',
    'derived-value-out-of-sync',
  ]) {
    const entry = fieldGuideEntries.find((candidate) => candidate.id === id);
    expect(entry, id).toBeDefined();
    expect(entry?.lessons, id).toContain('r12');
  }
});

it('validates every registered entry against the registered lesson ids', () => {
  for (const entry of fieldGuideEntries) {
    expect(validateEntry(entry, registeredLessonIds)).toEqual([]);
  }
});

it('reports a module without a default export as a registry problem', () => {
  const { entries, problems } = buildEntryRegistry({
    './entries/effects/clock-runs-faster.tsx': { default: clockEntry },
    './entries/errors/nothing.tsx': {},
  });

  expect(entries).toEqual([clockEntry]);
  expect(problems).toEqual([
    './entries/errors/nothing.tsx: must default-export a FieldGuideEntry',
  ]);
});

it('accepts the fixture entries', () => {
  for (const entry of fixtureEntries) {
    expect(validateEntry(entry, fixtureLessonIds)).toEqual([]);
  }
});

it('fails an entry without a cause', () => {
  const problems = validateEntry({ ...clockEntry, causes: [] }, fixtureLessonIds);

  expect(problems.join('\n')).toContain('at least one cause');
});

it('fails a cause without a how-to-confirm step', () => {
  const broken: FieldGuideEntry = {
    ...clockEntry,
    causes: [{ cause: 'The interval is never cleared', howToConfirm: [], fix: 'Clear it.' }],
  };

  expect(validateEntry(broken, fixtureLessonIds).join('\n')).toContain('howToConfirm');
});

it('fails a cause without a fix', () => {
  const broken: FieldGuideEntry = {
    ...clockEntry,
    causes: [
      {
        cause: 'The interval is never cleared',
        howToConfirm: [{ tool: 'Timeline', steps: ['Count the runs'] }],
        fix: '   ',
      },
    ],
  };

  expect(validateEntry(broken, fixtureLessonIds).join('\n')).toContain('needs a fix');
});

it('fails a linked lesson id that does not exist', () => {
  const problems = validateEntry({ ...blankPageEntry, lessons: ['i10', 'nope'] }, fixtureLessonIds);

  expect(problems.join('\n')).toContain('linked lesson "nope" does not exist');
});

it('fails an entry whose id does not equal its file name', () => {
  const problems = validateEntryFile('./entries/effects/clock-runs-faster.tsx', {
    ...clockEntry,
    id: 'some-other-id',
  });

  expect(problems.join('\n')).toContain('must equal the file name "clock-runs-faster"');
});

it('fails an entry whose category does not match its folder', () => {
  const problems = validateEntryFile('./entries/errors/clock-runs-faster.tsx', clockEntry);

  expect(problems.join('\n')).toContain('must equal its folder "errors"');
});

it('fails an entry in an unknown category folder', () => {
  const problems = validateEntryFile('./entries/unknown-category/clock-runs-faster.tsx', clockEntry);

  expect(problems.join('\n')).toContain('is not one of the categories');
});
