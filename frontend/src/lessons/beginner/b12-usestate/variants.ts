// The four b12 variants in one place: the lesson page and the "Value is one
// step behind" and "Nothing updates after a change" Field Guide entries show
// the same Good and Bad demos (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './Counter.good.tsx?raw';
import plusThreeIsOneSource from './plus-three-is-one.bad.tsx?raw';
import mutateArraySource from './mutate-array.bad.tsx?raw';
import replaceLosesFieldsSource from './replace-loses-fields.bad.tsx?raw';
import { Counter as GoodCounter } from './Counter.good';
import { PlusThreeIsOne } from './plus-three-is-one.bad';
import { MutateArray } from './mutate-array.bad';
import { ReplaceLosesFields } from './replace-loses-fields.bad';

export const goodCounterVariant: Variant = {
  id: 'good',
  label: 'state is a snapshot',
  kind: 'good',
  summary:
    'The updater form gives every call the result of the one before it, so "+3" really adds three. The list and the profile are copied with the spread syntax, so a new array and a new object each become the next value in state.',
  Demo: GoodCounter,
  source: goodSource,
  highlights: [
    {
      lines: [18, 24],
      note: 'the state values this render sees: a number, an array, a draft and an object',
    },
    {
      lines: [26, 31],
      note: 'the updater form: each call receives the result of the previous call, so the three adds stack',
    },
    {
      lines: [33, 50],
      note: 'immutable updates: a new array from the old one and a new object from the old one, so React sees a different value',
    },
  ],
};

export const plusThreeIsOneVariant: Variant = {
  id: 'bad-plus-three-is-one',
  label: '+3 adds only one',
  kind: 'bad',
  summary:
    'All three calls read the same `count` from this render, so each one queues "0 + 1". React keeps the last queued value and the count goes up by one, not three: state is a snapshot, not a live variable.',
  Demo: PlusThreeIsOne,
  source: plusThreeIsOneSource,
  prediction: {
    question: 'Click "+3" once from a count of 0. What does the count show?',
    choices: ['0', '1', '3'],
    answer: 1,
    explain:
      'All three calls read the same count from this render, so each one queues 0 + 1. React keeps the last queued value: the count goes up by one, not three.',
  },
  highlights: [
    {
      lines: [10, 10],
      note: 'the only state value: 0 for this render',
    },
    {
      lines: [14, 16],
      note: 'the bug: the same snapshot is read three times, so the same value is queued three times',
    },
  ],
};

export const mutateArrayVariant: Variant = {
  id: 'bad-mutate-array',
  label: 'mutate the array',
  kind: 'bad',
  summary:
    'The handler pushes the new todo into the array that is already in state and then sets that same array again. React compares the new value with the old one, sees the same array, and does not update the screen, so the new item does not show until something else causes a render.',
  Demo: MutateArray,
  source: mutateArraySource,
  highlights: [
    {
      lines: [13, 16],
      note: 'the list in state: the demos start from a fresh literal in every session',
    },
    {
      lines: [26, 27],
      note: 'the bug: the state array is changed in place, then the same reference is set again',
    },
    {
      lines: [45, 48],
      note: 'an unrelated state change forces a render, and only then does the pushed item appear',
    },
  ],
};

export const replaceLosesFieldsVariant: Variant = {
  id: 'bad-replace-loses-fields',
  label: 'replace the object',
  kind: 'bad',
  summary:
    'Changing the name replaces the whole profile with an object that has only a name. The email field that the form had before is gone, because the update did not copy the other fields from the previous object.',
  Demo: ReplaceLosesFields,
  source: replaceLosesFieldsSource,
  highlights: [
    {
      lines: [13, 16],
      note: 'the profile in state starts with a name and an email',
    },
    {
      lines: [18, 20],
      note: 'the bug: a brand-new object with one field replaces the whole profile, so the email is dropped',
    },
    {
      lines: [30, 31],
      note: 'what the learner sees: the email is missing after the first keystroke',
    },
  ],
};

export const b12Variants: Variant[] = [
  goodCounterVariant,
  plusThreeIsOneVariant,
  mutateArrayVariant,
  replaceLosesFieldsVariant,
];
