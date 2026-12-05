// The three i11 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m14-spec.md section i11): a tooltip
// that measures in useLayoutEffect before the paint, the same tooltip that
// measures in a plain useEffect after the paint, and a heavy loop inside
// useLayoutEffect that delays the first paint.
import type { Variant } from '../../../engine/types';
import goodSource from './Tooltip.good.tsx?raw';
import measureInEffectSource from './measure-in-effect.bad.tsx?raw';
import heavyLayoutEffectSource from './heavy-layout-effect.bad.tsx?raw';
import { Tooltip } from './Tooltip.good';
import { MeasureInEffect } from './measure-in-effect.bad';
import { HeavyLayoutEffect } from './heavy-layout-effect.bad';

export const goodTooltipVariant: Variant = {
  id: 'good',
  label: 'measure in useLayoutEffect before the paint',
  kind: 'good',
  summary:
    'The tooltip measures its height and moves below the message in useLayoutEffect, before the browser paints. No frame shows it in the wrong place, the counter stays at 0, and the Timeline shows a layout effect run before the commit that places the tooltip.',
  Demo: Tooltip,
  source: goodSource,
  highlights: [
    {
      lines: [28, 39],
      note: 'the measurement and the placement run in useLayoutEffect, so the correction happens after the DOM update and before the browser paints',
    },
    {
      lines: [22, 26],
      note: 'the first guess is above the message; the layout effect replaces it before it can reach the screen',
    },
    {
      lines: [103, 106],
      note: 'the slowed loop opens and closes the tooltip, so the measurement repeats and a wrong frame would be easy to see',
    },
  ],
};

export const measureInEffectVariant: Variant = {
  id: 'bad-measure-in-effect',
  label: 'measure in useEffect after the paint',
  kind: 'bad',
  summary:
    'The same tooltip measures in a plain useEffect. That effect runs after the browser has painted, so one frame shows the tooltip above the message, where the chat window clips it, and then it jumps below: a flicker. The Timeline shows a plain effect run where the Good variant shows a layout effect run.',
  Demo: MeasureInEffect,
  source: measureInEffectSource,
  highlights: [
    {
      lines: [26, 37],
      note: 'bad: useEffect runs after the paint, so the first guess above the message is painted before the correction',
    },
    {
      lines: [19, 23],
      note: 'the placement state starts at the wrong guess for the top of the chat window',
    },
    {
      lines: [58, 84],
      note: 'the browser-only frame probe counts the frames in which the tooltip is painted outside the chat window',
    },
  ],
};

export const heavyLayoutEffectVariant: Variant = {
  id: 'bad-heavy-layout-effect',
  label: 'a heavy layout effect blocks the paint',
  kind: 'bad',
  summary:
    'A large calculation runs inside useLayoutEffect. React has to finish every layout effect before it lets the browser paint, so the chat window and its tooltip appear only after the loop ends; the timing line shows how long the layout effect delayed the paint.',
  Demo: HeavyLayoutEffect,
  source: heavyLayoutEffectSource,
  highlights: [
    {
      lines: [25, 30],
      note: 'bad: the heavy calculation runs in useLayoutEffect, in the phase that must finish before the browser can paint',
    },
    {
      lines: [11, 17],
      note: 'the loop is deliberately large; its checksum is shown so the work cannot be optimised away',
    },
    {
      lines: [58, 58],
      note: 'the timing line reports the measured block, so the delay is visible, not just claimed',
    },
  ],
};

export const i11Variants: Variant[] = [
  goodTooltipVariant,
  measureInEffectVariant,
  heavyLayoutEffectVariant,
];
