// The two r11 variants in one place (docs/architecture/lesson-spec.md section 2
// and docs/architecture/lessons-m11-spec.md section r11): a cost reader that
// annotates where render cost comes from and checks an estimate against a live
// counter, and a filter with four hidden costs that the viewer reveals.
import type { Variant } from '../../../engine/types';
import goodSource from './CostReader.good.tsx?raw';
import badSource from './hidden-costs.bad.tsx?raw';
import { CostReader } from './CostReader.good';
import { HiddenCosts } from './hidden-costs.bad';

export const goodCostReaderVariant: Variant = {
  id: 'good',
  label: 'cost reader',
  kind: 'good',
  summary:
    'A small note list annotated with the five places render cost comes from: list size, work in render, props identity, context value and effects that set state. Set your estimate of renders per keystroke, type, and check it against the live counter of the same component.',
  Demo: CostReader,
  source: goodSource,
  highlights: [
    {
      lines: [32, 63],
      note: 'the five cost sources the reader checks before running the fixture',
    },
    {
      lines: [79, 102],
      note: 'the live copy of the fixture: a render counter, one string prop and the filter run in render',
    },
    {
      lines: [116, 142],
      note: 'the first keystroke records the base count, and the check compares renders per keystroke with the estimate',
    },
    {
      lines: [210, 210],
      note: 'the same component runs live beside the worksheet, so the estimate is checked, not guessed',
    },
  ],
};

export const hiddenCostsVariant: Variant = {
  id: 'bad-hidden-costs',
  label: 'hidden costs',
  kind: 'bad',
  summary:
    'A filter that looks ordinary but hides four render costs: a sort in render on each keystroke, a new context value object, an inline object prop to a memo child, and an effect chain that sets state twice. Reveal the four costs and the live counters confirm each one.',
  Demo: HiddenCosts,
  source: badSource,
  highlights: [
    {
      lines: [40, 53],
      note: 'cost 1: the whole list is copied, sorted and filtered while the board renders',
    },
    {
      lines: [73, 91],
      note: 'cost 3: the row is memoised, but the parent passes a new style object each render',
    },
    {
      lines: [93, 131],
      note: 'the four hidden costs the viewer reveals, each tied to a counter on screen',
    },
    {
      lines: [147, 156],
      note: 'cost 4: two effects copy state into state, and cost 2: a new context value object during render',
    },
    {
      lines: [179, 184],
      note: 'the provider and the inline style prop, the two lines that make the context and the memo row costly',
    },
  ],
};

export const r11Variants: Variant[] = [goodCostReaderVariant, hiddenCostsVariant];
