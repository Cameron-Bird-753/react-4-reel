// The two r02 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m8-spec.md section r02).
import type { Variant } from '../../../engine/types';
import goodSource from './ReadingOrder.good.tsx?raw';
import badSource from './tangled-component.bad.tsx?raw';
import { ReadingOrder } from './ReadingOrder.good';
import { TangledComponent } from './tangled-component.bad';

export const goodReadingOrderVariant: Variant = {
  id: 'good',
  label: 'reading order',
  kind: 'good',
  summary:
    'A 60-line CartPanel is split into the six parts a reader meets from top to bottom - props, state, derived values, effects, handlers and JSX - each with a colour, a word label and the question to ask there. Clicking a label marks the part being read.',
  Demo: ReadingOrder,
  source: goodSource,
  highlights: [
    {
      lines: [25, 32],
      note: 'every part keeps its colour and its word label; colour alone is never the only clue',
    },
    {
      lines: [44, 46],
      note: 'the question to ask at this part, next to the code it belongs to',
    },
    {
      lines: [48, 50],
      note: 'the fixture code: the CartPanel is text, not an imported component',
    },
  ],
};

export const tangledComponentVariant: Variant = {
  id: 'bad-tangled-component',
  label: 'tangled component',
  kind: 'bad',
  summary:
    'The same panel written in a tangled way: the total is copied into state and synced by an effect, the remove handler mutates the items prop, and the list hides an && whose left side is a number. "Show findings" marks the three problems.',
  Demo: TangledComponent,
  source: badSource,
  highlights: [
    {
      lines: [21, 23],
      note: 'the tangled fixture, read as text: the three mistakes are in this code',
    },
    {
      lines: [34, 36],
      note: 'the checklist findings stay hidden until the reader has done the reading',
    },
    {
      lines: [38, 55],
      note: 'the three findings: a derived value in state, a mutated prop, and an && with a number',
    },
  ],
};

export const r02Variants: Variant[] = [goodReadingOrderVariant, tangledComponentVariant];
