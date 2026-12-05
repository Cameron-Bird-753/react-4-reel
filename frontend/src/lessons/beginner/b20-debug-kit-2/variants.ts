// The two b20 variants in one place: the lesson page and the Field Guide
// entries reuse the same Good mini shop and the Bad app with six seeded bugs
// (docs/architecture/lesson-spec.md section 2; docs/architecture/
// lessons-m7-spec.md section b20).
import type { Variant } from '../../../engine/types';
import goodSource from './MiniShop.good.tsx?raw';
import badSource from './six-seeded-bugs.bad.tsx?raw';
import { MiniShop } from './MiniShop.good';
import { SixSeededBugs } from './six-seeded-bugs.bad';

export const goodMiniShopVariant: Variant = {
  id: 'good',
  label: 'mini shop',
  kind: 'good',
  summary:
    'The whole mini app with every rule in place: the clock stops on unmount, the search keeps the answer for the word in the box, the notes follow their product through a sort, the add buttons are real buttons, and one cart count feeds the header and the panel.',
  Demo: MiniShop,
  source: goodSource,
  highlights: [
    {
      lines: [59, 63],
      note: 'the clock interval returns a cleanup, so unmount stops the ticking',
    },
    {
      lines: [73, 100],
      note: 'every search run has an ignore flag raised by the cleanup, so an older answer cannot overwrite the newer one',
    },
    {
      lines: [130, 131],
      note: 'each row is keyed by the product id, so a note stays with its product through a sort',
    },
    {
      lines: [140, 142],
      note: 'the add control is a real <button>, so Tab reaches it and Enter or Space works',
    },
  ],
};

export const sixSeededBugsVariant: Variant = {
  id: 'bad-six-seeded-bugs',
  label: 'six seeded bugs',
  kind: 'bad',
  summary:
    'Six bugs in one app, one from each earlier lesson: a leaking clock interval, a search race, index keys, a div button, a second cart count and a total written into the DOM by hand. The lesson text hides the answers behind a Bug hunt list; the highlights mark the faulty lines.',
  Demo: SixSeededBugs,
  source: badSource,
  highlights: [
    {
      lines: [61, 65],
      note: 'bug 1 (b18): the interval effect has no cleanup, so it keeps ticking after unmount',
    },
    {
      lines: [93, 106],
      note: 'bug 2 (b19): no ignore flag and no abort, so the slower answer for an older query wins',
    },
    {
      lines: [137, 140],
      note: 'bug 3 (b15): key={index} ties each row to its position, not to its product',
    },
    {
      lines: [146, 158],
      note: 'bug 4 (b14): a <div onClick> adds to the cart, but Tab skips it',
    },
    {
      lines: [56, 58],
      note: 'bug 5 (b09): the header keeps a second cart count that nothing updates',
    },
    {
      lines: [117, 125],
      note: 'bug 6 (b11): the discount writes text into the DOM, and the next render writes its own total back',
    },
  ],
};

export const b20Variants: Variant[] = [goodMiniShopVariant, sixSeededBugsVariant];
