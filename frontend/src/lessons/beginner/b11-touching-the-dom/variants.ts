// The four b11 variants in one place: the lesson page and the "DOM change gets
// undone" Field Guide entry show the same Good and Bad demos
// (docs/architecture/lesson-spec.md section 2).
import type { Variant } from '../../../engine/types';
import goodSource from './Panel.good.tsx?raw';
import reactOverwritesSource from './react-overwrites.bad.tsx?raw';
import removeReactNodeSource from './remove-react-node.bad.tsx?raw';
import classToggleDriftSource from './class-toggle-drift.bad.tsx?raw';
import { Panel as GoodPanel } from './Panel.good';
import { ReactOverwrites } from './react-overwrites.bad';
import { RemoveReactNode } from './remove-react-node.bad';
import { ClassToggleDrift } from './class-toggle-drift.bad';

export const goodPanelVariant: Variant = {
  id: 'good',
  label: 'state drives the panel',
  kind: 'good',
  summary:
    'The panel\'s className and the button\'s label both come from one `open` state, so they cannot disagree. The ref is used only to move focus into the input when the panel opens, which is a job React does not calculate from state.',
  Demo: GoodPanel,
  source: goodSource,
  highlights: [
    {
      lines: [10, 11],
      note: 'one `open` state and one ref: the state drives the page, the ref only reaches the DOM node',
    },
    {
      lines: [13, 18],
      note: 'the ref does the one imperative job state cannot calculate: focus the input after the panel opens',
    },
    {
      lines: [26, 34],
      note: 'the label, the className and the button text all read the same state, so the panel and the label agree',
    },
  ],
};

export const reactOverwritesVariant: Variant = {
  id: 'bad-react-overwrites',
  label: 'React overwrites your change',
  kind: 'bad',
  summary:
    'The "Make red" button writes "Done!" and a red colour straight into the label. The next counter click makes React write its own text again, so "Done!" disappears while the colour stays: React compares the new render with its last render, not with the DOM.',
  Demo: ReactOverwrites,
  source: reactOverwritesSource,
  highlights: [
    {
      lines: [12, 22],
      note: 'the bug: the click handler writes the label\'s text and colour by hand, outside React',
    },
    {
      lines: [26, 27],
      note: 'React still believes it owns this label and that its text is "Clicked 0 times"',
    },
    {
      lines: [28, 33],
      note: 'a counter click changes React\'s own output for the label, so React writes its text over "Done!"',
    },
  ],
};

export const removeReactNodeVariant: Variant = {
  id: 'bad-remove-react-node',
  label: 'remove a React-owned node',
  kind: 'bad',
  summary:
    'The "Remove banner" button deletes a node React rendered, but React still thinks the banner is shown. Asking React to remove it again crashes the commit with a removeChild / NotFoundError; an error boundary inside the demo shows the message instead of blanking the page.',
  Demo: RemoveReactNode,
  source: removeReactNodeSource,
  highlights: [
    {
      lines: [38, 46],
      note: 'the bug: the first click removes React\'s node by hand; the second asks React to remove it again',
    },
    {
      lines: [48, 61],
      note: 'the banner is rendered from `showBanner`, so React keeps a record of the node the first click deleted',
    },
    {
      lines: [66, 74],
      note: 'the error boundary keeps the page up and shows the commit error',
    },
  ],
};

export const classToggleDriftVariant: Variant = {
  id: 'bad-class-toggle-drift',
  label: 'class toggle drifts from state',
  kind: 'bad',
  summary:
    'The "Toggle panel" button flips the panel\'s class by hand, while React\'s `open` state never changes. The panel becomes visible but the label still says "Closed": the class and the state are two sources of truth for the same fact.',
  Demo: ClassToggleDrift,
  source: classToggleDriftSource,
  highlights: [
    {
      lines: [9, 15],
      note: 'the bug: the click changes the DOM class only; the state the label reads is never updated',
    },
    {
      lines: [23, 30],
      note: 'the label reads `open` while the panel\'s visibility reads the class, so the two drift apart',
    },
  ],
};

export const b11Variants: Variant[] = [
  goodPanelVariant,
  reactOverwritesVariant,
  removeReactNodeVariant,
  classToggleDriftVariant,
];
