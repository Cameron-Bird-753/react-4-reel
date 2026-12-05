// The three i01 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m13-spec.md section i01): one owner that
// passes filter and selection down, a child that copies the filter into state,
// and two children that each keep their own selection.
import type { Variant } from '../../../engine/types';
import goodSource from './FilterAndList.good.tsx?raw';
import copiedSource from './copied-into-child-state.bad.tsx?raw';
import twoSelectionsSource from './selection-in-two-places.bad.tsx?raw';
import { FilterAndList } from './FilterAndList.good';
import { ShopPage as CopiedFilterShop } from './copied-into-child-state.bad';
import { ShopPage as TwoSelectionsShop } from './selection-in-two-places.bad';

export const goodFilterAndListVariant: Variant = {
  id: 'good',
  label: 'one owner',
  kind: 'good',
  summary:
    'ShopPage owns the filter and the selected product and passes both to FilterBar, ProductList and DetailPane as props, so changing the filter keeps the list and the detail pane in step and the "Who owns what" box names each owner.',
  Demo: FilterAndList,
  source: goodSource,
  highlights: [
    {
      lines: [41, 48],
      note: 'a controlled component: the select shows the prop value and reports the change; it keeps no copy',
    },
    {
      lines: [62, 87],
      note: 'ProductList receives the visible products, the selection and a callback as typed props',
    },
    {
      lines: [105, 120],
      note: 'the single owner: ShopPage holds both values and repairs the selection for a new filter',
    },
    {
      lines: [125, 135],
      note: 'props down to every child, plus the box that names the owner of each value',
    },
  ],
};

export const copiedIntoChildStateVariant: Variant = {
  id: 'bad-copied-filter',
  label: 'filter copied into child state',
  kind: 'bad',
  summary:
    'ProductList copies the filter prop into its own useState when it mounts, so changing the filter updates the page text while the product list keeps showing every product from the first render.',
  Demo: CopiedFilterShop,
  source: copiedSource,
  highlights: [
    {
      lines: [60, 63],
      note: 'bad: the prop is read once and stored in the child’s own state',
    },
    {
      lines: [66, 75],
      note: 'the list renders from the copy, so a new filter never reaches these rows',
    },
    {
      lines: [80, 89],
      note: 'the parent owns the live filter and passes each new value down, but the child ignores it',
    },
  ],
};

export const twoSelectionsVariant: Variant = {
  id: 'bad-two-selections',
  label: 'selection in two places',
  kind: 'bad',
  summary:
    'ProductList and DetailPane each keep their own selectedId, so after a filter change the list moves its selection to the first visible product while the detail pane still shows the old one.',
  Demo: TwoSelectionsShop,
  source: twoSelectionsSource,
  highlights: [
    {
      lines: [63, 72],
      note: 'bad: the list keeps its own selection and repairs it on a filter change',
    },
    {
      lines: [95, 98],
      note: 'bad: the detail pane keeps a second copy that never hears the list',
    },
    {
      lines: [108, 116],
      note: 'the page owns only the filter; no component owns the selection both children need',
    },
  ],
};

export const i01Variants: Variant[] = [
  goodFilterAndListVariant,
  copiedIntoChildStateVariant,
  twoSelectionsVariant,
];
