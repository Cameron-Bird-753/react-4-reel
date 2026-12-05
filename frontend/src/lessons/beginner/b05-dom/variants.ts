// The two b05 variants in one place: the lesson page and the "Two displays
// disagree" Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './VanillaCounter.good.tsx?raw';
import twoPlacesDriftSource from './two-places-drift.bad.tsx?raw';
import { VanillaCounter as GoodVanillaCounter } from './VanillaCounter.good';
import { TwoPlacesDrift } from './two-places-drift.bad';

export const goodVanillaCounterVariant: Variant = {
  id: 'good',
  label: 'one count, painted twice',
  kind: 'good',
  summary:
    'The badge "Count: N" and the big number always agree: one variable `count` and one paint() write both places, and the list uses one listener on the `ul` so the log names the clicked button.',
  Demo: GoodVanillaCounter,
  source: goodSource,
  highlights: [
    {
      lines: [31, 35],
      note: 'one count, one paint(): both displays are written from the same number, so they cannot drift',
    },
    {
      lines: [74, 84],
      note: 'one listener on the `ul`: the click bubbles up from the button (event.target) to the list (event.currentTarget)',
    },
    {
      lines: [89, 94],
      note: 'cleanup: remove the listener and the nodes the effect made, so React still owns only the empty container',
    },
  ],
};

export const twoPlacesDriftVariant: Variant = {
  id: 'bad-two-places-drift',
  label: 'two places drift',
  kind: 'bad',
  summary:
    'The badge and the big number each keep their own copy of the count: after "+1, +1, -1" the badge says 2 and the big number says 1, because "-1" writes only the big number and Reset writes only the badge.',
  Demo: TwoPlacesDrift,
  source: twoPlacesDriftSource,
  highlights: [
    {
      lines: [18, 20],
      note: 'two copies of the same number; nothing keeps them equal',
    },
    {
      lines: [53, 56],
      note: 'bad: "-1" changes and paints only the big number; the badge copy stays at 2',
    },
    {
      lines: [62, 65],
      note: 'bad: Reset changes and paints only the badge; the big number copy keeps its value',
    },
  ],
};

export const b05Variants: Variant[] = [goodVanillaCounterVariant, twoPlacesDriftVariant];
