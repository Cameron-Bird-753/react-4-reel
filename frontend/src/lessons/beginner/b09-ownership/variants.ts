// The three b09 variants in one place: the lesson page and the "two places
// show different values" Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './Cart.good.tsx?raw';
import childPushesParentArraySource from './child-pushes-parent-array.bad.tsx?raw';
import twoCartCountsSource from './two-cart-counts.bad.tsx?raw';
import { ShopPage as GoodShopPage } from './Cart.good';
import { ChildPushesParentArray } from './child-pushes-parent-array.bad';
import { TwoCartCounts } from './two-cart-counts.bad';

export const goodCartVariant: Variant = {
  id: 'good',
  label: 'one owner, props down',
  kind: 'good',
  summary:
    'ShopPage owns the cart array. Header shows its count from props, ProductRow calls onAdd(id), and CartPanel lists the items from props, so the header and the panel show the same number after every add.',
  Demo: GoodShopPage,
  source: goodSource,
  highlights: [
    {
      lines: [65, 74],
      note: 'the single owner: the cart array lives in ShopPage, and only its handler replaces it with a new array',
    },
    {
      lines: [25, 28],
      note: 'Header has no state of its own; it reads the count the owner passes down',
    },
    {
      lines: [38, 43],
      note: 'ProductRow receives onAdd(id) and sends the add up as a callback instead of touching the cart',
    },
    {
      lines: [51, 55],
      note: 'CartPanel reads the same owned array from props, so it cannot drift from the header',
    },
  ],
};

export const twoCartCountsVariant: Variant = {
  id: 'bad-two-cart-counts',
  label: 'two cart counts',
  kind: 'bad',
  summary:
    'Header and CartPanel each keep their own count state. The product rows update only the panel, so after two adds the header says 0 items and the panel says 2 items.',
  Demo: TwoCartCounts,
  source: twoCartCountsSource,
  highlights: [
    {
      lines: [19, 21],
      note: 'the first owner: Header creates its own count state and nothing ever updates it',
    },
    {
      lines: [46, 52],
      note: 'the second owner: CartPanel creates another count state and its handler increments that one',
    },
    {
      lines: [58, 60],
      note: 'the product rows sit in the panel, so the only count they can update is the panel one',
    },
    {
      lines: [67, 72],
      note: 'ShopPage renders both components side by side and owns no cart, so nothing joins the two counts',
    },
  ],
};

export const childPushesParentArrayVariant: Variant = {
  id: 'bad-child-pushes-parent-array',
  label: 'a child pushes into the parent array',
  kind: 'bad',
  summary:
    'ProductRow receives the parent\'s items array and pushes into it. The array changes but no state setter runs, so the count stays at 0 after the add; only an unrelated delivery-note toggle re-renders the parent and shows the new count.',
  Demo: ChildPushesParentArray,
  source: childPushesParentArraySource,
  highlights: [
    {
      lines: [30, 34],
      note: 'the bug: the child pushes into the array it was given and tells no one, so React schedules no render',
    },
    {
      lines: [42, 46],
      note: 'the parent owns the items array in state but never gives the child a way to ask for a change',
    },
    {
      lines: [50, 51],
      note: 'the count is derived from the array, which is correct, but the screen is not re-rendered after the push',
    },
    {
      lines: [57, 60],
      note: 'the unrelated toggle changes state and re-renders the parent; the pushed item appears only now',
    },
  ],
};

export const b09Variants: Variant[] = [
  goodCartVariant,
  twoCartCountsVariant,
  childPushesParentArrayVariant,
];
