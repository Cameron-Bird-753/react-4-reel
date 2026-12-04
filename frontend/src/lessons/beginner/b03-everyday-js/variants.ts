// The two b03 variants in one place: the lesson page and the "A function still
// uses an old value" Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './PriceTags.good.tsx?raw';
import staleClosureSource from './stale-closure.bad.tsx?raw';
import { PriceTags as GoodPriceTags } from './PriceTags.good';
import { PriceTags as StaleClosurePriceTags } from './stale-closure.bad';

export const goodPriceTagsVariant: Variant = {
  id: 'good',
  label: 'reads the current price',
  kind: 'good',
  Demo: GoodPriceTags,
  source: goodSource,
  highlights: [
    {
      lines: [8, 8],
      note: 'the import: one name brought in from another module',
    },
    {
      lines: [28, 28],
      note: 'an arrow function with destructuring: filter keeps only the items whose inStock is true',
    },
    {
      lines: [29, 29],
      note: 'destructuring in map and a template string: each item becomes one line of text',
    },
    {
      lines: [37, 37],
      note: 'spread: a new object with the old fields and the raised price',
    },
    {
      lines: [40, 40],
      note: 'the label maker: a closure created after the raise, so it reads the current price when it is called',
    },
  ],
};

export const staleClosureVariant: Variant = {
  id: 'bad-stale-closure',
  label: 'old price from a closure',
  kind: 'bad',
  Demo: StaleClosurePriceTags,
  source: staleClosureSource,
};

export const b03Variants: Variant[] = [goodPriceTagsVariant, staleClosureVariant];
