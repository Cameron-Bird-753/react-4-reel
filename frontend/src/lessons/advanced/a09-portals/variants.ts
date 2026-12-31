// The three a09 variants in one place (docs/architecture/lesson-spec.md
// section 2 and docs/architecture/lessons-m16-spec.md section a09): the Good
// widget settings dialog in a portal, with role, aria-modal, a labelled title,
// a focus trap and focus return; the Bad outside-click variant whose DOM check
// closes the dialog on a click inside it because React events bubble through
// the React tree; and the Bad plain-div overlay with no dialog semantics. The
// highlights mark the lines the lesson text asks the learner to compare.
import type { Variant } from '../../../engine/types';
import goodSource from './WidgetDialog.good.tsx?raw';
import outsideClickSource from './outside-click-closes.bad.tsx?raw';
import noSemanticsSource from './no-dialog-semantics.bad.tsx?raw';
import { WidgetDialogDemo } from './WidgetDialog.good';
import { OutsideClickCloses } from './outside-click-closes.bad';
import { NoDialogSemantics } from './no-dialog-semantics.bad';

export const goodWidgetDialogVariant: Variant = {
  id: 'good',
  label: 'a dialog in a portal, with focus handled',
  kind: 'good',
  summary:
    'The settings dialog is rendered with createPortal into a node the demo owns. It has role="dialog", aria-modal and a labelled title, moves focus to its first field, keeps Tab inside, closes on Escape and returns focus to the opener. A click inside the dialog still reaches the settings card through the React tree, and the log shows it.',
  Demo: WidgetDialogDemo,
  source: goodSource,
  highlights: [
    {
      lines: [34, 45],
      note: 'focus moves to the first field after the commit that opens the dialog, and back to the opener after the commit that closes it',
    },
    {
      lines: [58, 65],
      note: 'the click from inside the dialog arrives at the card through the React tree, although the dialog is not inside the card in the DOM',
    },
    {
      lines: [137, 157],
      note: 'createPortal puts the dialog in a node this demo owns; role, aria-modal and aria-labelledby give it a name and a modality',
    },
  ],
};

export const outsideClickClosesVariant: Variant = {
  id: 'outside-click-closes',
  label: 'an outside click closes the dialog',
  kind: 'bad',
  summary:
    'The settings card closes the dialog when the click target looks outside its own DOM node. The dialog is portalled outside the card, so every click inside the dialog looks outside, even though React bubbled that click through the card. One click on the dialog text closes it.',
  Demo: OutsideClickCloses,
  source: outsideClickSource,
  highlights: [
    {
      lines: [53, 61],
      note: 'the outside-click check asks the DOM, so the portalled dialog is "outside" the card for every click inside it',
    },
    {
      lines: [109, 113],
      note: 'the card is the React parent of the portal, so React delivers the dialog click to this handler',
    },
    {
      lines: [124, 139],
      note: 'the dialog itself has role, aria-modal and a label; the bug is only where the outside click is measured',
    },
  ],
};

export const noDialogSemanticsVariant: Variant = {
  id: 'no-dialog-semantics',
  label: 'an overlay without dialog semantics',
  kind: 'bad',
  summary:
    'The overlay is a plain div: no role="dialog", no aria-modal, no accessible name and no focus handling. It looks like a dialog to the eye, but a screen reader announces nothing special, focus stays on the button behind it, Tab is not kept inside it and Escape does nothing.',
  Demo: NoDialogSemantics,
  source: noSemanticsSource,
  highlights: [
    {
      lines: [40, 49],
      note: 'a div overlay: no role, no aria-modal and no label, so the accessibility tree has no dialog',
    },
    {
      lines: [51, 60],
      note: 'the panel is a div too; only the text inside it says "Widget settings"',
    },
    {
      lines: [72, 80],
      note: 'focus is never moved into the overlay, and closing it returns nothing to the opener',
    },
  ],
};

export const a09Variants: Variant[] = [
  goodWidgetDialogVariant,
  outsideClickClosesVariant,
  noDialogSemanticsVariant,
];
