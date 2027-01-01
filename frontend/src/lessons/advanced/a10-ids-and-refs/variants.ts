// The three a10 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m16-spec.md section a10): the Good
// widget with one useId per field and a ChartPanel that exposes reset() through
// useImperativeHandle, with `ref` passed as a plain prop; the Bad copy whose
// fields all share id="name"; and the Bad parent that receives the chart's DOM
// node and rewrites it by hand. The highlights mark the lines the lesson text
// asks the learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './FieldGroup.good.tsx?raw';
import hardcodedSource from './hardcoded-ids.bad.tsx?raw';
import exposedSource from './exposed-dom-node.bad.tsx?raw';
import { FieldGroupDemo } from './FieldGroup.good';
import { HardcodedIds } from './hardcoded-ids.bad';
import { ExposedDomNode } from './exposed-dom-node.bad';

export const goodFieldGroupVariant: Variant = {
  id: 'good',
  label: 'a unique id per field, a method per chart',
  kind: 'good',
  summary:
    'The same widget field appears twice, and each copy builds its label, input and hint ids from useId, so every label focuses its own input. The chart keeps its DOM to itself and exposes reset() through a handle; in React 19 the parent passes ref as a plain prop.',
  Demo: FieldGroupDemo,
  source: goodSource,
  highlights: [
    {
      lines: [28, 32],
      note: 'useId gives each copy of the field its own id; the label htmlFor, the input id and the hint id are built from it',
    },
    {
      lines: [52, 66],
      note: 'ref arrives as a plain prop (no forwardRef) and useImperativeHandle publishes only reset(), which changes the chart state',
    },
    {
      lines: [114, 119],
      note: 'the parent hands its ref to the chart and calls the exposed reset(); it never reads or edits the chart\u2019s DOM',
    },
  ],
};

export const hardcodedIdsVariant: Variant = {
  id: 'hardcoded-ids',
  label: 'two widgets share one id',
  kind: 'bad',
  summary:
    'Both copies of the widget use id="name" for their input, so the document has only one element with that id: the first. Clicking the second copy\u2019s label focuses the first input, and the second input has no label of its own in the accessibility tree.',
  Demo: HardcodedIds,
  source: hardcodedSource,
  highlights: [
    {
      lines: [25, 27],
      note: 'the same hard-coded id and hint id in every copy of the component',
    },
    {
      lines: [43, 44],
      note: 'two copies of the field are on screen, so the duplicated id is a collision, not a one-off',
    },
  ],
};

export const exposedDomNodeVariant: Variant = {
  id: 'exposed-dom-node',
  label: 'the parent rewrites the child\u2019s DOM',
  kind: 'bad',
  summary:
    'The chart hands its DOM node to the parent through a ref, and the parent rewrites the heading by hand. The text changes and stays until the chart’s point count changes: React writes its own heading back and the parent\u2019s edit disappears, because React keeps its own record of that node.',
  Demo: ExposedDomNode,
  source: exposedSource,
  highlights: [
    {
      lines: [16, 18],
      note: 'the ref type is a DOM node, so the parent can reach any node inside the chart',
    },
    {
      lines: [26, 31],
      note: 'the chart renders its heading from state, so React believes it owns that text',
    },
    {
      lines: [56, 63],
      note: 'the parent writes heading.textContent by hand; React never learns about the edit',
    },
  ],
};

export const a10Variants: Variant[] = [
  goodFieldGroupVariant,
  hardcodedIdsVariant,
  exposedDomNodeVariant,
];
