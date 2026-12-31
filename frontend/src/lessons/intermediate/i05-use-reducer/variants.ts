// The three i05 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m13-spec.md section i05): a checkout whose
// status is one reducer union; a checkout whose three boolean flags can show
// loading and error together; and a reducer that mutates the state and returns
// the same object, so the screen never updates.
import type { Variant } from '../../../engine/types';
import goodSource from './Checkout.good.tsx?raw';
import booleanSoupSource from './boolean-soup.bad.tsx?raw';
import mutatingReducerSource from './mutating-reducer.bad.tsx?raw';
import { Checkout } from './Checkout.good';
import { BooleanSoup } from './boolean-soup.bad';
import { MutatingReducer } from './mutating-reducer.bad';

export const goodCheckoutVariant: Variant = {
  id: 'good',
  label: 'one status value at a time',
  kind: 'good',
  summary:
    'The checkout keeps its whole status in one reducer value: ready, submitting, an error with a message, or done with an order id. The render switches over that one value, so the screen shows exactly one state at a time.',
  Demo: Checkout,
  source: goodSource,
  highlights: [
    {
      lines: [8, 18],
      note: 'one State union with four shapes, and the actions that move between them',
    },
    {
      lines: [34, 47],
      note: 'the reducer is pure: each action returns a new state object, and the default branch is never',
    },
    {
      lines: [49, 62],
      note: 'the render switches over the one status value, so no two states can be shown together',
    },
    {
      lines: [113, 114],
      note: 'a single status element renders the text for whichever state is current',
    },
  ],
};

export const booleanSoupVariant: Variant = {
  id: 'bad-boolean-soup',
  label: 'loading and error at once',
  kind: 'bad',
  summary:
    'The checkout keeps three separate flags: loading, error and done. Pressing Try again turns loading back on without clearing the error flag, so "Loading…" and the error text are on screen together.',
  Demo: BooleanSoup,
  source: booleanSoupSource,
  highlights: [
    {
      lines: [17, 19],
      note: 'three independent booleans instead of one status: every combination of true and false is reachable',
    },
    {
      lines: [28, 48],
      note: 'bad: the retry sets loading true but never clears the error flag, so both stay true',
    },
    {
      lines: [54, 56],
      note: 'each flag renders its own line, so two can appear at the same time',
    },
  ],
};

export const mutatingReducerVariant: Variant = {
  id: 'bad-mutating-reducer',
  label: 'reducer mutates the state',
  kind: 'bad',
  summary:
    'The reducer changes the state object in place and returns that same object. React compares the old and new state by reference, sees the same object and bails out: it may still call the component, but it does not update the screen, so the screen keeps the count from the last committed render.',
  Demo: MutatingReducer,
  source: mutatingReducerSource,
  highlights: [
    {
      lines: [13, 17],
      note: 'bad: the reducer writes into the old state object and returns the same reference',
    },
    {
      lines: [23, 30],
      note: 'the screen still shows the count from the first render, because React bailed out and never updated it',
    },
  ],
};

export const i05Variants: Variant[] = [
  goodCheckoutVariant,
  booleanSoupVariant,
  mutatingReducerVariant,
];
