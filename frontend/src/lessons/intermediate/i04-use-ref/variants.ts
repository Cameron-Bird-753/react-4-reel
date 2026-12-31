// The four i04 variants in one place (docs/architecture/lesson-spec.md section
// 2 and docs/architecture/lessons-m13-spec.md section i04): a dialog that moves
// focus in, traps it, closes on Escape and returns it to the opener; a ref read
// during render; a dialog that leaves focus on body when it closes; and a counter
// kept in a ref so the screen never updates.
import type { Variant } from '../../../engine/types';
import goodSource from './EditDialog.good.tsx?raw';
import refReadSource from './ref-read-in-render.bad.tsx?raw';
import noFocusReturnSource from './no-focus-return.bad.tsx?raw';
import refInsteadOfStateSource from './ref-instead-of-state.bad.tsx?raw';
import { EditDialog } from './EditDialog.good';
import { RefReadInRender } from './ref-read-in-render.bad';
import { NoFocusReturn } from './no-focus-return.bad';
import { RefInsteadOfState } from './ref-instead-of-state.bad';

export const goodEditDialogVariant: Variant = {
  id: 'good',
  label: 'focus moved, trapped and returned',
  kind: 'good',
  summary:
    'Opening the dialog moves focus to the first field, Tab and Shift+Tab stay inside it, Escape closes it, and focus returns to the Edit product button. A render counter kept in a ref shows that a ref can hold a value without scheduling a render.',
  Demo: EditDialog,
  source: goodSource,
  highlights: [
    {
      lines: [22, 26],
      note: 'the render counter is a ref: it is a diagnostic, so changing it must not cause a render (reading it during render bends the ref rule; acceptable only for this diagnostic)',
    },
    {
      lines: [28, 39],
      note: 'after the commit that opens the dialog, focus moves into it; after a close it returns to the opener',
    },
    {
      lines: [44, 77],
      note: 'the dialog handles Escape and wraps Tab at its first and last controls',
    },
  ],
};

export const refReadInRenderVariant: Variant = {
  id: 'bad-ref-read-in-render',
  label: 'ref read during render',
  kind: 'bad',
  summary:
    'The demo reads inputRef.current.value during render. On the first render the ref is null because the input does not exist yet, so the read throws; the demo catches the error and shows it instead of letting the page crash.',
  Demo: RefReadInRender,
  source: refReadSource,
  highlights: [
    {
      lines: [14, 20],
      note: 'bad: the render reads the ref before the commit, and the null read throws',
    },
    {
      lines: [33, 38],
      note: 'the demo catches the error inside the component and shows it, so the page stays up',
    },
  ],
};

export const noFocusReturnVariant: Variant = {
  id: 'bad-no-focus-return',
  label: 'focus lost when the dialog closes',
  kind: 'bad',
  summary:
    'The dialog opens and closes, but nothing puts focus back on the button that opened it. When the dialog and its Close button leave the DOM, focus falls to the page body, so the next Tab does not return to that button.',
  Demo: NoFocusReturn,
  source: noFocusReturnSource,
  highlights: [
    {
      lines: [11, 31],
      note: 'bad: no opener ref and no focus code, so closing the dialog drops focus to the page body',
    },
  ],
};

export const refInsteadOfStateVariant: Variant = {
  id: 'bad-ref-instead-of-state',
  label: 'counter kept in a ref',
  kind: 'bad',
  summary:
    'The click count is kept in a ref. Clicking changes the number in the ref, but a ref change does not re-render, so the screen keeps showing 0 even though the clicks happened.',
  Demo: RefInsteadOfState,
  source: refInsteadOfStateSource,
  highlights: [
    {
      lines: [11, 20],
      note: 'bad: the count is written to a ref but shown on screen, so the screen cannot follow it',
    },
  ],
};

export const i04Variants: Variant[] = [
  goodEditDialogVariant,
  refReadInRenderVariant,
  noFocusReturnVariant,
  refInsteadOfStateVariant,
];
