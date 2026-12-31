// The four b15 variants in one place: the lesson page and the
// `typed-text-jumps-row` and `missing-key-warning` Field Guide entries reuse
// these Good and Bad components (docs/architecture/lesson-spec.md section 2;
// lessons-m7-spec.md section b15).
import type { Variant } from '../../../engine/types';
import goodSource from './ProductNotes.good.tsx?raw';
import indexKeysSource from './index-keys.bad.tsx?raw';
import randomKeysSource from './random-keys.bad.tsx?raw';
import missingKeySource from './missing-key.bad.tsx?raw';
import { ProductNotes as GoodProductNotes } from './ProductNotes.good';
import { IndexKeys } from './index-keys.bad';
import { RandomKeys } from './random-keys.bad';
import { MissingKey } from './missing-key.bad';

export const goodProductNotesVariant: Variant = {
  id: 'good',
  label: 'keys by product id',
  kind: 'good',
  summary:
    'Every row has a product name and its own note input, keyed by the product id. Type a note, then sort, delete the first row or add a product: the note stays with its product because the key names the row, not its position.',
  Demo: GoodProductNotes,
  source: goodSource,
  highlights: [
    {
      lines: [23, 23],
      note: 'the product array in state: sorting and deleting make a new array with the same product objects',
    },
    {
      lines: [26, 28],
      note: 'sorting changes the order of the array; the rows are not rebuilt, they move',
    },
    {
      lines: [34, 44],
      note: 'adding a product appends a new row with its own id',
    },
    {
      lines: [60, 70],
      note: 'each row gets a stable identity from key={product.id}',
    },
    {
      lines: [65, 68],
      note: 'the note is uncontrolled: its text lives in the input, and the key is what keeps that input with the right product',
    },
  ],
};

export const indexKeysVariant: Variant = {
  id: 'bad-index-keys',
  label: 'index keys',
  kind: 'bad',
  summary:
    'The rows use key={index}, the position in the array. Type a note in the Tea row, then press "Sort by price": the note stays at its old position and appears in another product\u2019s row, because React identifies the rows by position.',
  Demo: IndexKeys,
  source: indexKeysSource,
  highlights: [
    {
      lines: [60, 61],
      note: 'the bug: key={index} identifies a row by its position, so a reordered row keeps the old row\u2019s identity',
    },
    {
      lines: [62, 67],
      note: 'the product name and the note input: after a sort, the name changes but the input at this position stays, with its text',
    },
    {
      lines: [25, 27],
      note: '"Sort by price" reorders the same product objects; index keys make React reuse each position instead of moving the rows',
    },
  ],
};

export const randomKeysVariant: Variant = {
  id: 'bad-random-keys',
  label: 'random keys',
  kind: 'bad',
  summary:
    'Every row gets key={Math.random()}, a new value on every render. Type one character in a note: React throws all the rows away and builds new ones, so the note input loses focus after a single keystroke. Typing in the filter rebuilds the rows too.',
  Demo: RandomKeys,
  source: randomKeysSource,
  highlights: [
    {
      lines: [44, 44],
      note: 'the bug: a random key is a new identity on every render, so React cannot match the old rows to the new ones',
    },
    {
      lines: [37, 40],
      note: 'the controlled filter: each keystroke re-renders the list',
    },
    {
      lines: [49, 54],
      note: 'the controlled note input: each keystroke re-renders and its row is replaced, so focus is lost',
    },
  ],
};

export const missingKeyVariant: Variant = {
  id: 'bad-missing-key',
  label: 'missing key',
  kind: 'bad',
  summary:
    'The list items have no key at all. React warns in the Console that every child in a list needs a unique key, and falls back to the row position, so a note can follow the position after a sort just like the index-key version.',
  Demo: MissingKey,
  source: missingKeySource,
  highlights: [
    {
      lines: [59, 61],
      note: 'the bug: the <li> elements are rendered from an array with no key prop',
    },
    {
      lines: [62, 67],
      note: 'without a key, React matches the rows by position and the note input stays where the position was',
    },
    {
      lines: [71, 74],
      note: 'the Console warning the learner sees is the lesson: each child in a list should have a unique key',
    },
  ],
};

export const b15Variants: Variant[] = [
  goodProductNotesVariant,
  indexKeysVariant,
  randomKeysVariant,
  missingKeyVariant,
];
