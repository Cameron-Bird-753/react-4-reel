// The three a01 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m15-spec.md section a01): the Good
// widget grid that keeps each note, the Bad type change that resets the note,
// and the Bad conditional banner that shifts every position. The highlights
// mark the lines the lesson text asks the learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './WidgetSwap.good.tsx?raw';
import typeChangeSource from './type-change-resets.bad.tsx?raw';
import positionShiftSource from './conditional-position-shift.bad.tsx?raw';
import { WidgetSwap } from './WidgetSwap.good';
import { TypeChangeResets } from './type-change-resets.bad';
import { ConditionalPositionShift } from './conditional-position-shift.bad';

export const goodWidgetSwapVariant: Variant = {
  id: 'good',
  label: 'same type, same position, keys',
  kind: 'good',
  summary:
    'Type a note in any widget, switch it between the chart and the table view, and move it up or down: React keeps the same instance, so the note follows the same widget.',
  Demo: WidgetSwap,
  source: goodSource,
  highlights: [
    {
      lines: [31, 32],
      note: 'one WidgetBody component type owns the note; the view is only a prop, so switching it updates this instance instead of replacing it',
    },
    {
      lines: [71, 72],
      note: 'the card keeps which view it shows, so re-rendering the grid re-renders this card rather than mounting a new one',
    },
    {
      lines: [99, 99],
      note: 'the body sits at the same position inside the card on every render, and that position stays the same across a view switch',
    },
    {
      lines: [134, 142],
      note: 'key={widget.id} gives each card its identity, so moving a widget moves its instance and its note with it',
    },
  ],
};

export const typeChangeResetsVariant: Variant = {
  id: 'type-change-resets',
  label: 'type change resets',
  kind: 'bad',
  summary:
    'The chart and the table are two different component types and each one wraps the note. Switching the view unmounts one type and mounts the other, so the note comes back empty.',
  Demo: TypeChangeResets,
  source: typeChangeSource,
  highlights: [
    {
      lines: [27, 28],
      note: 'ChartView is its own component type and owns the note',
    },
    {
      lines: [48, 49],
      note: 'TableView is a second component type with a second, separate note; the two do not share state',
    },
    {
      lines: [92, 96],
      note: 'the bug: switching the view puts a different component type at the same position, so React unmounts one view and mounts the other',
    },
  ],
};

export const conditionalPositionShiftVariant: Variant = {
  id: 'conditional-position-shift',
  label: 'conditional position shift',
  kind: 'bad',
  summary:
    'A maintenance banner is added at the front of the same list of unkeyed cards. React matches cards by position, so every note moves one widget and the first widget\u2019s note is lost.',
  Demo: ConditionalPositionShift,
  source: positionShiftSource,
  highlights: [
    {
      lines: [45, 52],
      note: 'the banner is a different component that renders one more list item',
    },
    {
      lines: [60, 63],
      note: 'the bug: the banner and the cards form one array with no keys, so adding the banner changes every position after it',
    },
    {
      lines: [62, 62],
      note: 'the cards are mapped into the array without a key; React has nothing but the position to match them by',
    },
    {
      lines: [75, 75],
      note: 'the whole array is one unkeyed list, so each card is matched with whatever card sat at its position',
    },
  ],
};

export const a01Variants: Variant[] = [
  goodWidgetSwapVariant,
  typeChangeResetsVariant,
  conditionalPositionShiftVariant,
];
