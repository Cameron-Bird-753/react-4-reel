// The three i06 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m13-spec.md section i06): a room that
// provides the current user once and lets a deep item read it through context;
// a room with one item rendered outside the provider; and a room that drills
// the user through five components.
import type { Variant } from '../../../engine/types';
import goodSource from './ChatTheme.good.tsx?raw';
import outsideProviderSource from './outside-provider.bad.tsx?raw';
import propDrillingSource from './prop-drilling.bad.tsx?raw';
import { ChatTheme } from './ChatTheme.good';
import { OutsideProvider } from './outside-provider.bad';
import { PropDrilling } from './prop-drilling.bad';

export const goodChatThemeVariant: Variant = {
  id: 'good',
  label: 'provider at the top',
  kind: 'good',
  summary:
    'The room provides the current user once at the top. A deep MessageItem reads it with context, and RoomLayout receives children instead of a forwarded user prop, so the user reaches the message without being passed through the layout.',
  Demo: ChatTheme,
  source: goodSource,
  highlights: [
    {
      lines: [19, 26],
      note: 'a context with a default, and a deep consumer that reads the provided value',
    },
    {
      lines: [44, 54],
      note: 'composition: RoomLayout receives children and never sees the current user',
    },
    {
      lines: [57, 68],
      note: 'the provider sits above the room, so every message below it can read the user',
    },
  ],
};

export const outsideProviderVariant: Variant = {
  id: 'bad-outside-provider',
  label: 'one item outside the provider',
  kind: 'bad',
  summary:
    'One MessageItem is rendered outside the provider. No provider sits above it, so useContext returns the context default and that message shows "Guest" while the messages inside the provider show the current user.',
  Demo: OutsideProvider,
  source: outsideProviderSource,
  highlights: [
    {
      lines: [19, 19],
      note: 'the default value is what a consumer without a provider above it receives',
    },
    {
      lines: [30, 45],
      note: 'bad: the last message is outside the provider, so it reads "Guest"',
    },
    {
      lines: [46, 50],
      note: 'what the learner sees: two items with the user, one with the default',
    },
  ],
};

export const propDrillingVariant: Variant = {
  id: 'bad-prop-drilling',
  label: 'the user passed through five components',
  kind: 'bad',
  summary:
    'The current user is passed as a prop from the room page to MessageItem through five components that only forward it. The items show a "props passed through" counter, so the length of that chain is visible on screen.',
  Demo: PropDrilling,
  source: propDrillingSource,
  highlights: [
    {
      lines: [17, 22],
      note: 'every wrapper carries the user and the number of props forwarded so far',
    },
    {
      lines: [24, 54],
      note: 'bad: five components take the user only to pass it to the next one',
    },
    {
      lines: [56, 63],
      note: 'the consumer finally reads the user, after five components that did not',
    },
  ],
};

export const i06Variants: Variant[] = [
  goodChatThemeVariant,
  outsideProviderVariant,
  propDrillingVariant,
];
