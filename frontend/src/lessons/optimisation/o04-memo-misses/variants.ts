// The variants of lesson o04 (docs/architecture/lesson-spec.md section 2 and
// docs/architecture/visuals-spec.md section 3).
import type { Variant } from '../../../engine/types';
import { SortedOnce } from './Sorted.good';
import goodSource from './Sorted.good.tsx?raw';
import { NeverAHit } from './object-dep.bad';
import objectDepSource from './object-dep.bad.tsx?raw';
import { SaveInsideMemo } from './memo-with-effect.bad';
import memoWithEffectSource from './memo-with-effect.bad.tsx?raw';

export const goodVariant: Variant = {
  id: 'good',
  label: 'a dependency that can be equal',
  kind: 'good',
  summary: 'Type a note: the number of calculations stays. Change the order: it goes up by one. The dependency is a string, and equal strings are the same.',
  Demo: SortedOnce,
  source: goodSource,
  highlights: [
    {
      lines: [28, 31],
      note: 'order is a string, so React can find that nothing changed',
    },
  ],
};

export const objectDepVariant: Variant = {
  id: 'object-dep',
  label: 'never a hit',
  kind: 'bad',
  summary: 'Type a note: the number of calculations goes up on every key although the order stays the same. The dependency is an object made in this render, so it never equals the last one.',
  Demo: NeverAHit,
  source: objectDepSource,
  highlights: [
    {
      lines: [29, 29],
      note: 'a new object on each render',
    },
    {
      lines: [30, 33],
      note: 'the list compares the object, not what is in it',
    },
  ],
  prediction: {
    question: 'The dependency is the object { order }, and order does not change. You type three letters in the note. How many more times does the calculation run?',
    choices: [
      'None, because order is the same',
      'Three, once for each letter',
      'One, and then never again',
    ],
    answer: 1,
    explain: 'Each render makes a new object. React compares objects by reference, so the dependency looks changed each time.',
  },
};

export const memoWithEffectVariant: Variant = {
  id: 'memo-with-effect',
  label: 'saving inside useMemo',
  kind: 'bad',
  summary: 'One save is written before you press anything. Press Save twice with the same level and no new one is written. The saving follows the rules of a calculation, not your clicks.',
  Demo: SaveInsideMemo,
  source: memoWithEffectSource,
  highlights: [
    {
      lines: [17, 19],
      note: 'a side effect in a calculation: it runs when React calculates',
    },
    {
      lines: [39, 39],
      note: 'this is where the save belongs: in the click',
    },
  ],
};

export const o04Variants: Variant[] = [goodVariant, objectDepVariant, memoWithEffectVariant];
