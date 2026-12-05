// The three i07 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m14-spec.md section i07): a chat split into a
// user context and a memoised draft context, a chat whose single context value
// is a new object on every render, and a chat whose single memoised context
// value still carries the draft.
import type { Variant } from '../../../engine/types';
import goodSource from './ChatRooms.good.tsx?raw';
import newValueObjectSource from './new-value-object.bad.tsx?raw';
import oneBigContextSource from './one-big-context.bad.tsx?raw';
import { ChatRooms } from './ChatRooms.good';
import { NewValueObject } from './new-value-object.bad';
import { OneBigContext } from './one-big-context.bad';

export const goodChatRoomsVariant: Variant = {
  id: 'good',
  label: 'split contexts with stable values',
  kind: 'good',
  summary:
    'The board provides the current user and the typing draft through two separate contexts, and the draft value is memoised. Typing re-renders the typing preview, while the room list render count stays where it was.',
  Demo: ChatRooms,
  source: goodSource,
  highlights: [
    {
      lines: [17, 20],
      note: 'two contexts, one per value: reading the user does not subscribe a component to the draft',
    },
    {
      lines: [30, 35],
      note: 'the room list reads only the user context and shows how many times it rendered',
    },
    {
      lines: [66, 73],
      note: 'memoised values: the draft object changes only with the draft, and the user object never changes',
    },
  ],
};

export const newValueObjectVariant: Variant = {
  id: 'bad-new-value-object',
  label: 'a new value object on every render',
  kind: 'bad',
  summary:
    'One context holds the user, the draft and the setter, and its value is a new object on every render. Every keystroke re-renders both the room list and the typing preview, so their render counts climb together.',
  Demo: NewValueObject,
  source: newValueObjectSource,
  highlights: [
    {
      lines: [16, 16],
      note: 'one context carries the user, the draft and the setter',
    },
    {
      lines: [63, 65],
      note: 'bad: the value object is a new object on every render',
    },
    {
      lines: [26, 34],
      note: 'the room list shows its render count, which grows on every keystroke',
    },
  ],
};

export const oneBigContextVariant: Variant = {
  id: 'bad-one-big-context',
  label: 'one big context, even memoised',
  kind: 'bad',
  summary:
    'Everything is still in one context, but the value is memoised. The draft is part of that value, so it changes on every keystroke and the room list re-renders just as before.',
  Demo: OneBigContext,
  source: oneBigContextSource,
  highlights: [
    {
      lines: [16, 16],
      note: 'one context still carries everything, including the draft',
    },
    {
      lines: [63, 69],
      note: 'memoised, but the draft is in the dependencies, so the value changes on every keystroke',
    },
    {
      lines: [26, 34],
      note: 'the room list is a consumer of that same value, so its count climbs too',
    },
  ],
};

export const i07Variants: Variant[] = [
  goodChatRoomsVariant,
  newValueObjectVariant,
  oneBigContextVariant,
];
