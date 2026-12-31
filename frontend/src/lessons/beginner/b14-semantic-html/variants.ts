// The four b14 variants in one place: the lesson page and the
// `cant-reach-with-tab` Field Guide entry reuse these Good and Bad components
// (docs/architecture/lesson-spec.md section 2; lessons-m7-spec.md section b14).
import type { Variant } from '../../../engine/types';
import goodSource from './AddToCart.good.tsx?raw';
import divOnClickSource from './div-onclick.bad.tsx?raw';
import tabIndexHalfFixSource from './tabindex-half-fix.bad.tsx?raw';
import linkWithoutHrefSource from './link-without-href.bad.tsx?raw';
import { AddToCart as GoodAddToCart } from './AddToCart.good';
import { DivOnClick } from './div-onclick.bad';
import { TabIndexHalfFix } from './tabindex-half-fix.bad';
import { LinkWithoutHref } from './link-without-href.bad';

export const goodAddToCartVariant: Variant = {
  id: 'good',
  label: 'real button, label and link',
  kind: 'good',
  summary:
    'Each "Add to cart" is a real button with a visible name, every quantity input has a label, "Details" is a link with an href, and the focus outline stays visible. Tab reaches the controls and Enter or Space adds an item.',
  Demo: GoodAddToCart,
  source: goodSource,
  highlights: [
    {
      lines: [22, 27],
      note: 'the focus outline stays visible on every control, instead of being switched off',
    },
    {
      lines: [53, 62],
      note: 'a labelled quantity input: the label gives the field its accessible name',
    },
    {
      lines: [63, 70],
      note: 'a real <button>: the browser gives it the button role, a tab stop and Enter/Space activation',
    },
    {
      lines: [71, 73],
      note: 'a real link with an href: focusable, announced as a link and activated by Enter',
    },
    {
      lines: [77, 77],
      note: 'aria-live="polite": a screen reader announces the new cart count without moving focus',
    },
  ],
};

export const divOnClickVariant: Variant = {
  id: 'bad-div-onclick',
  label: 'div with onClick',
  kind: 'bad',
  summary:
    'A div with onClick reacts to a mouse click, but it has no button role, no tab stop and no key handling. Tab skips it, Enter and Space do nothing, and a screen reader does not announce it as a button.',
  Demo: DivOnClick,
  source: divOnClickSource,
  highlights: [
    {
      lines: [15, 25],
      note: 'the bug: a div with onClick; no role, no tabIndex and no onKeyDown, so only the mouse can use it',
    },
    {
      lines: [14, 14],
      note: 'a real link before it: Tab moves from here straight past the div',
    },
    {
      lines: [26, 26],
      note: 'the next real control: focus jumps here, skipping "Add to cart"',
    },
  ],
};

export const tabIndexHalfFixVariant: Variant = {
  id: 'bad-tabindex-half-fix',
  label: 'tabIndex half fix',
  kind: 'bad',
  summary:
    'The div now has tabIndex={0} and an onKeyDown handler for Enter, so Tab reaches it and Enter adds an item. Space still does nothing, the page scrolls, and the element still has no button role.',
  Demo: TabIndexHalfFix,
  source: tabIndexHalfFixSource,
  highlights: [
    {
      lines: [13, 18],
      note: 'the half fix: only Enter is handled; a real button also reacts to Space',
    },
    {
      lines: [23, 34],
      note: 'tabIndex adds a tab stop but no role and no accessible name beyond the text',
    },
    {
      lines: [36, 36],
      note: 'the cart count: announced, but the control that changes it is still not a button',
    },
  ],
};

export const linkWithoutHrefVariant: Variant = {
  id: 'bad-link-without-href',
  label: 'link without href',
  kind: 'bad',
  summary:
    'The "Add to cart" anchor has no href, so it is not a real link and has no place in the Tab order: keyboard users cannot reach it. Its inline outline: none would also hide the focus indicator on it.',
  Demo: LinkWithoutHref,
  source: linkWithoutHrefSource,
  highlights: [
    {
      lines: [15, 25],
      note: 'the bug: an anchor with onClick but no href, plus outline: none to hide focus',
    },
    {
      lines: [20, 20],
      note: 'outline: none hides this element\'s focus indicator, which would matter as soon as it could take focus',
    },
    {
      lines: [26, 26],
      note: 'Tab skips the anchor and lands on this real button instead',
    },
  ],
};

export const b14Variants: Variant[] = [
  goodAddToCartVariant,
  divOnClickVariant,
  tabIndexHalfFixVariant,
  linkWithoutHrefVariant,
];
