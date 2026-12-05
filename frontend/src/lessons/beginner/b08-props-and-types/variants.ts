// The three b08 variants in one place: the lesson page and the "TypeScript is
// happy, the app is not" Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './ProductList.good.tsx?raw';
import mutatesPropSource from './mutates-prop.bad.tsx?raw';
import stringPriceSource from './string-price.bad.tsx?raw';
import { ProductList as GoodProductList } from './ProductList.good';
import { MutatesProp } from './mutates-prop.bad';
import { StringPrice } from './string-price.bad';

export const goodProductListVariant: Variant = {
  id: 'good',
  label: 'one owner, props down',
  kind: 'good',
  summary:
    'The parent owns the product list and the cart total. Each ProductCard gets its product and an onDiscount callback; the discount runs in the parent, which replaces the product with a new one, so the card and the total both show 9.00.',
  Demo: GoodProductList,
  source: goodSource,
  highlights: [
    {
      lines: [10, 17],
      note: 'one type describes a product; the card receives that type plus the callbacks that ask the owner to change the data',
    },
    {
      lines: [51, 58],
      note: 'the discount is applied by the owner, which creates a new product object instead of changing the prop it was given',
    },
    {
      lines: [64, 67],
      note: 'the cart total is derived from the same owned data, so the card and the total cannot disagree',
    },
  ],
};

export const mutatesPropVariant: Variant = {
  id: 'bad-mutates-prop',
  label: 'mutating a prop',
  kind: 'bad',
  summary:
    'The card applies the discount by writing into the product prop it received. Nothing tells the parent, so the cart total stays 10.00; the card only shows 9.00 after the unrelated delivery-note toggle re-renders the parent.',
  Demo: MutatesProp,
  source: mutatesPropSource,
  highlights: [
    {
      lines: [29, 29],
      note: 'the bug: the child rewrites a prop object the parent owns, and no event goes up to the owner',
    },
    {
      lines: [23, 23],
      note: 'the card reads the price it was given; it has no state and no way to change it honestly',
    },
    {
      lines: [43, 43],
      note: 'the owner computed the cart total once and is never told about the change, so it keeps 10.00',
    },
  ],
};

export const stringPriceVariant: Variant = {
  id: 'bad-string-price',
  label: 'a string price',
  kind: 'bad',
  summary:
    'The prices come from JSON text, and JSON.parse returns any, so TypeScript lets a string price through into a number prop. The total adds a number to a string and shows 01212 instead of 24.',
  Demo: StringPrice,
  source: stringPriceSource,
  highlights: [
    {
      lines: [10, 16],
      note: "the bug: the quoted prices are a string at runtime, but JSON.parse returns any and the typed product accepts them; typed directly as price: '12', TypeScript would refuse this",
    },
    {
      lines: [33, 33],
      note: 'the checker sees number + number; at runtime the first + joins a number and a string',
    },
    {
      lines: [25, 25],
      note: 'the card prints the price it was promised was a number, and nothing warns it that it is text',
    },
  ],
};

export const b08Variants: Variant[] = [
  goodProductListVariant,
  mutatesPropVariant,
  stringPriceVariant,
];
