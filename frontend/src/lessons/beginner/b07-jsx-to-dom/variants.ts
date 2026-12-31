// The three b07 variants in one place: the lesson page and the "Zero on
// screen" / "Hooks count changed" Field Guide entries show the same Good and
// Bad demos (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './ReactCounter.good.tsx?raw';
import zeroOnScreenSource from './zero-on-screen.bad.tsx?raw';
import calledAsFunctionSource from './component-called-as-function.bad.tsx?raw';
import { ReactCounter as GoodReactCounter } from './ReactCounter.good';
import { ZeroOnScreen } from './zero-on-screen.bad';
import { ComponentCalledAsFunction } from './component-called-as-function.bad';

export const goodReactCounterVariant: Variant = {
  id: 'good',
  label: 'counters with their own state',
  kind: 'good',
  summary:
    'One Counter component is used twice, for Cups and for Mugs, and the two numbers move independently: each element gets its own component instance and its own useState. The Element view under them prints the object JSX makes: type Counter, props {label: "Cups"}, key null.',
  Demo: GoodReactCounter,
  source: goodSource,
  highlights: [
    {
      lines: [11, 12],
      note: 'the Counter function is the element type, and its useState lives on the instance React creates for that element',
    },
    {
      lines: [36, 37],
      note: 'the same component used twice: two elements, so two instances and two independent counts',
    },
    {
      lines: [40, 44],
      note: 'the Element view: type, props and key of the object createElement returns for <Counter label="Cups" />',
    },
  ],
};

export const zeroOnScreenVariant: Variant = {
  id: 'bad-zero-on-screen',
  label: 'zero on screen',
  kind: 'bad',
  summary:
    'The cup list starts empty and the page shows a stray 0 where the list should be. Adding the cups shows the list; emptying it again brings the 0 back, because cups.length is the number 0 and && returns its left side.',
  Demo: ZeroOnScreen,
  source: zeroOnScreenSource,
  highlights: [
    {
      lines: [36, 38],
      note: 'the bug: when the length is 0, && returns 0, and React renders the number 0 as text; a filled list returns the list element',
    },
    {
      lines: [18, 19],
      note: 'the list component itself is fine; it only ever renders when it is given the cup elements',
    },
    {
      lines: [40, 41],
      note: 'the button swaps the fixture and the empty array, so the learner can see the 0 appear and disappear',
    },
  ],
};

export const calledAsFunctionVariant: Variant = {
  id: 'bad-component-called-as-function',
  label: 'component called as a function',
  kind: 'bad',
  summary:
    'The parent calls Counter({ label: "Cups" }) as a plain function, so the counter\'s useState belongs to the parent. "Show counter" would add a hook to the parent, so React stops on that first click with a hook-count error that the demo\'s error boundary shows while the page stays up.',
  Demo: ComponentCalledAsFunction,
  source: calledAsFunctionSource,
  highlights: [
    {
      lines: [51, 52],
      note: 'the parent owns one state hook; the counter is not rendered as an element, so it gets no instance of its own',
    },
    {
      lines: [60, 60],
      note: 'the bug: calling the function runs the counter\'s useState inside the parent, so the parent\'s hook list changes with the toggle',
    },
    {
      lines: [13, 28],
      note: 'the error boundary catches the render error, stores the message and shows it, so the demo page keeps working',
    },
  ],
};

export const b07Variants: Variant[] = [
  goodReactCounterVariant,
  zeroOnScreenVariant,
  calledAsFunctionVariant,
];
