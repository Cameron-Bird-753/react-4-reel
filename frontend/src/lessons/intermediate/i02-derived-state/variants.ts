// The three i02 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m13-spec.md section i02): totals calculated
// during render, a total kept in state and synced by an effect, and a chain of
// three effects that each set the next value.
import type { Variant } from '../../../engine/types';
import goodSource from './CartTotals.good.tsx?raw';
import syncSource from './sync-with-effect.bad.tsx?raw';
import chainSource from './effect-chain.bad.tsx?raw';
import { CartTotals } from './CartTotals.good';
import { SyncWithEffect } from './sync-with-effect.bad';
import { EffectChain } from './effect-chain.bad';

export const goodCartTotalsVariant: Variant = {
  id: 'good',
  label: 'computed during render',
  kind: 'good',
  summary:
    'The item count, subtotal and free-shipping flag are worked out from the cart during render, so adding a product changes the screen in one render; a useMemo caches only a deliberately heavy sort.',
  Demo: CartTotals,
  source: goodSource,
  highlights: [
    {
      lines: [31, 35],
      note: 'the derived values are calculated from the cart on every render; no second state copy',
    },
    {
      lines: [37, 43],
      note: 'useMemo caches only the deliberately heavy sort, for cost, not for correctness',
    },
  ],
};

export const syncWithEffectVariant: Variant = {
  id: 'bad-sync-effect',
  label: 'total synced by an effect',
  kind: 'bad',
  summary:
    'The subtotal is stored in state and copied from the cart by an effect, so each change commits once with the old total and then again with the new one; the "Commits with the old total" counter grows.',
  Demo: SyncWithEffect,
  source: syncSource,
  highlights: [
    {
      lines: [41, 49],
      note: 'bad: the total is a second state copy, filled in by an effect after the commit',
    },
    {
      lines: [51, 57],
      note: 'the render notices that the state copy and the calculation disagree, which is the extra render',
    },
  ],
};

export const effectChainVariant: Variant = {
  id: 'bad-effect-chain',
  label: 'effect chain',
  kind: 'bad',
  summary:
    'Three effects each set the next value in a chain, so one click on Add one causes four renders: the click render and one render for every effect that writes state.',
  Demo: EffectChain,
  source: chainSource,
  highlights: [
    {
      lines: [8, 12],
      note: 'bad: four related values in four separate useState hooks',
    },
    {
      lines: [14, 25],
      note: 'bad: each effect writes a value the next effect depends on, so one click cascades',
    },
  ],
};

export const i02Variants: Variant[] = [
  goodCartTotalsVariant,
  syncWithEffectVariant,
  effectChainVariant,
];
