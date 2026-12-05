// The three i08 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m14-spec.md section i08): a custom hook used
// by two panels that each get their own state, a hook hidden behind a
// condition so the hook list shifts, and two panels that assume the same
// custom hook shares its state.
import type { Variant } from '../../../engine/types';
import goodSource from './useOnlineStatus.good.tsx?raw';
import hookInConditionSource from './hook-in-condition.bad.tsx?raw';
import sharedStateSource from './shared-state-assumption.bad.tsx?raw';
import { UseRoomMessages } from './useOnlineStatus.good';
import { HookInCondition } from './hook-in-condition.bad';
import { SharedStateAssumption } from './shared-state-assumption.bad';

export const goodUseOnlineStatusVariant: Variant = {
  id: 'good',
  label: 'a custom hook with its own state',
  kind: 'good',
  summary:
    'Both panels call useRoomMessages(roomId), a custom hook that keeps its message list and draft in useState. Each call gets its own copy, so sending in the Inbox leaves the Digest unchanged and both panels keep working.',
  Demo: UseRoomMessages,
  source: goodSource,
  highlights: [
    {
      lines: [24, 42],
      note: 'a custom hook: the name starts with "use", it calls useState, and every call keeps its own message list and draft',
    },
    {
      lines: [49, 58],
      note: 'each panel calls the hook separately, so the state it reads belongs to that panel',
    },
    {
      lines: [82, 94],
      note: 'the same custom hook used twice: the logic is shared, the state is not',
    },
  ],
};

export const hookInConditionVariant: Variant = {
  id: 'bad-hook-in-condition',
  label: 'a hook inside a condition',
  kind: 'bad',
  summary:
    'A useState call sits inside `if (showDraft)`. While the draft box is shown the component calls three hooks; hiding it calls two, so React finds fewer hooks than before and throws. The table shows slot 2 changing owner before the error boundary shows the message.',
  Demo: HookInCondition,
  source: hookInConditionSource,
  highlights: [
    {
      lines: [42, 50],
      note: 'bad: the draft hook only runs while the box is shown, so the scroll hook moves from slot 3 to slot 2',
    },
    {
      lines: [89, 93],
      note: 'the table the demo fills in before the toggle: slot 2 was "draft", now "scroll"',
    },
    {
      lines: [95, 105],
      note: 'the toggle hides the draft box and updates the table; the render that follows is the one React stops',
    },
  ],
};

export const sharedStateAssumptionVariant: Variant = {
  id: 'bad-shared-state-assumption',
  label: 'a custom hook does not share state',
  kind: 'bad',
  summary:
    'Two panels call the same custom hook and expect one shared message list. Adding a message in the Inbox does not change the Digest, because each call to the hook keeps its own state.',
  Demo: SharedStateAssumption,
  source: sharedStateSource,
  highlights: [
    {
      lines: [14, 26],
      note: 'the custom hook keeps its messages in its own useState, so every call starts with its own copy',
    },
    {
      lines: [30, 45],
      note: 'the Inbox adds to the state of its own call to the hook',
    },
    {
      lines: [49, 63],
      note: 'the Digest calls the same hook but reads a different state, so its count never follows the Inbox',
    },
  ],
};

export const i08Variants: Variant[] = [
  goodUseOnlineStatusVariant,
  hookInConditionVariant,
  sharedStateAssumptionVariant,
];
