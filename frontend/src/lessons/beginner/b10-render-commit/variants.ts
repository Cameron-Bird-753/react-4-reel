// The three b10 variants in one place: the lesson page and the "random values
// every render" Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './TicketDesk.good.tsx?raw';
import sideEffectInRenderSource from './side-effect-in-render.bad.tsx?raw';
import randomInRenderSource from './random-in-render.bad.tsx?raw';
import { TicketDesk as GoodTicketDesk } from './TicketDesk.good';
import { SideEffectInRender } from './side-effect-in-render.bad';
import { RandomInRender } from './random-in-render.bad';

export const goodTicketDeskVariant: Variant = {
  id: 'good',
  label: 'one ticket, once',
  kind: 'good',
  summary:
    'The ticket number is made once in a useState initializer. Typing a name only renders the desk again, so the ticket number stays; the "Sent events" list grows only when Send is clicked, because the click handler is the one place that sends.',
  Demo: GoodTicketDesk,
  source: goodSource,
  highlights: [
    {
      lines: [19, 24],
      note: 'the ticket number is made once in the initializer; the name and the sent lines live in state',
    },
    {
      lines: [26, 30],
      note: 'the click handler does the work: this is where a "sent" line is written, never during render',
    },
    {
      lines: [32, 42],
      note: 'the render only calculates: it reads the ticket and the name from state and shows them',
    },
    {
      lines: [43, 50],
      note: 'the list is rendered from state, so it grows on a click and stays put while typing',
    },
  ],
};

export const sideEffectInRenderVariant: Variant = {
  id: 'bad-side-effect-in-render',
  label: 'a side effect in render',
  kind: 'bad',
  summary:
    'The render pushes a "page viewed" line into a module-level log. Every keystroke renders the desk again and adds another line (two per render with StrictMode on), so the list holds far more events than the number of Send clicks.',
  needsStrictMode: true,
  Demo: SideEffectInRender,
  source: sideEffectInRenderSource,
  prediction: {
    question:
      'With StrictMode on, one keystroke in the Name field adds how many "page viewed" lines to the sent list?',
    choices: ['None, only Send adds a line', 'One line', 'Two lines'],
    answer: 2,
    explain:
      'The render itself writes a line, and StrictMode renders the component twice in development, so each keystroke adds two lines. Watch the Sent events list grow without anyone clicking Send.',
  },
  highlights: [
    {
      lines: [23, 29],
      note: 'the module-level log is reset when the demo mounts, so each visit starts with an empty list',
    },
    {
      lines: [34, 43],
      note: 'the bug: the render writes a "page viewed" line, so typing adds lines nobody sent',
    },
    {
      lines: [45, 57],
      note: 'the click handler writes the one real send, then a state update renders again and the log grows once more',
    },
    {
      lines: [59, 79],
      note: 'the counts on screen compare Send clicks with the log; the list itself comes from the module-level array',
    },
  ],
};

export const randomInRenderVariant: Variant = {
  id: 'bad-random-in-render',
  label: 'random values in render',
  kind: 'bad',
  summary:
    'The ticket number is made with Math.random() during render, so every render makes a new one. Type a name and the ticket number changes even though nothing about the ticket did.',
  Demo: RandomInRender,
  source: randomInRenderSource,
  highlights: [
    {
      lines: [10, 13],
      note: 'the ticket number has no input but the random call itself',
    },
    {
      lines: [15, 19],
      note: 'the bug: the render calls Math.random(), so the output depends on something other than props and state',
    },
    {
      lines: [21, 30],
      note: 'typing changes the name state, which renders the desk again and makes another random ticket',
    },
  ],
};

export const b10Variants: Variant[] = [
  goodTicketDeskVariant,
  sideEffectInRenderVariant,
  randomInRenderVariant,
];
