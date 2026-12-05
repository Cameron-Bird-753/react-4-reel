// The three b06 variants in one place: the lesson page and the "Stack trace"
// Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './OrderTotal.good.tsx?raw';
import typoSource from './typo-crashes-add.bad.tsx?raw';
import staleSource from './stale-price-list.bad.tsx?raw';
import { OrderTotal as GoodOrderTotal } from './OrderTotal.good';
import { TypoCrashesAdd } from './typo-crashes-add.bad';
import { StalePriceList } from './stale-price-list.bad';

export const goodOrderTotalVariant: Variant = {
  id: 'good',
  label: 'loads prices and adds up the order',
  kind: 'good',
  summary:
    "Adding Tea, Bread and Jam shows a total of 9.00, and 'Load prices' fetches the fixture with fakeApi: the status goes from 'loading...' to 'loaded at <ms>', the Console gets one line per click and the on-screen log shows the same click.",
  Demo: GoodOrderTotal,
  source: goodSource,
  highlights: [
    {
      lines: [46, 52],
      note: 'every Add click writes one Console line and one on-screen log line, then updates the order',
    },
    {
      lines: [54, 68],
      note: 'the request id: only the newest price request may write the list, so an older slow answer is ignored',
    },
    {
      lines: [70, 74],
      note: 'the status line moves from loading to "loaded at N ms" and the log records the same moment',
    },
  ],
};

export const typoCrashesAddVariant: Variant = {
  id: 'bad-typo-crashes-add',
  label: 'typo crashes the add',
  kind: 'bad',
  summary:
    "Clicking 'Add Jam' shows a box titled 'What the Console shows': the id 'jamm' finds no product, reading the price of undefined throws a TypeError, and the demo catches the error so the page keeps working.",
  Demo: TypoCrashesAdd,
  source: typoSource,
  highlights: [
    {
      lines: [20, 24],
      note: 'the id "jamm" does not exist in the fixture; the other two ids do',
    },
    {
      lines: [45, 48],
      note: 'the lookup gives undefined, and the next line reads .price on it: that read throws',
    },
    {
      lines: [50, 56],
      note: 'the catch keeps the page alive and keeps the message and the first stack lines for the box',
    },
  ],
};

export const stalePriceListVariant: Variant = {
  id: 'bad-stale-price-list',
  label: 'stale price list',
  kind: 'bad',
  summary:
    "Clicking 'Load prices' twice quickly with the slow network leaves two requests in flight; the first answer sets the list and the second is ignored, so the total keeps the first answer while the on-screen log shows which answer arrived when.",
  Demo: StalePriceList,
  source: staleSource,
  highlights: [
    {
      lines: [32, 34],
      note: 'the guard remembers that a list is loaded; it does not remember which request the list answers',
    },
    {
      lines: [49, 63],
      note: 'both clicks send a request, and the first answer to arrive sets the loaded flag',
    },
    {
      lines: [65, 69],
      note: 'the newer answer is thrown away: the total stays on the list from the earlier request',
    },
  ],
};

export const b06Variants: Variant[] = [
  goodOrderTotalVariant,
  typoCrashesAddVariant,
  stalePriceListVariant,
];
