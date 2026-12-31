// Field Guide entry: focus lost after closing a dialog (lessons i04, i12 and
// a09; docs/architecture/lesson-spec.md section 11 and the seed line "Focus lost
// after closing a dialog / deleting an item -> no focus management"). No demo:
// the section lists the entry without one; the i04 demos are named in the
// how-to-confirm steps.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'focus-lost-after-close',
  symptom:
    'After a dialog closes, focus is lost: the page body holds it, the next Tab moves on from somewhere else instead of the control that opened the dialog, and a keyboard user has to walk back to where they were.',
  plainSymptom: 'Focus lost after closing a dialog',
  category: 'a11y',
  causes: [
    {
      cause:
        'Nothing returns focus to the opener. When the dialog unmounts while its Close button holds focus, the browser moves focus to the page body; without a ref to the button that opened the dialog and a focus call after the close, nothing puts it back.',
      howToConfirm: [
        {
          tool: 'the i04 demo and document.activeElement',
          steps: [
            'Select the Bad "focus lost when the dialog closes" variant, close the dialog, then log document.activeElement: it is the page body.',
            'Repeat with the Good variant: after Escape or Save, document.activeElement is the Edit product button that opened the dialog.',
            'Put the mouse away, close the dialog with the keyboard and press Tab: focus does not return to the Edit product button (Chrome moves on to the next control after the place where the dialog was).',
          ],
        },
        {
          tool: 'Elements > Accessibility pane and the source',
          steps: [
            'Watch the focused element in the Accessibility pane while the dialog closes: the focused node disappears from the tree.',
            'Check the dialog source for a ref to the opener and a focus call after the close; if neither exists, focus has no way back.',
          ],
        },
      ],
      fix: 'Keep a ref to the element that opened the dialog and focus it after the dialog closes, in the effect that runs when open becomes false. For a deleted item, move focus to a stable neighbour or the list heading instead of letting it fall to the page body.',
    },
    {
      cause:
        'The code focuses an element inside the dialog that is itself being removed, or calls focus on the opener while it cannot take focus yet (disabled, or inert behind a modal dialog). In the first case the node unmounts and the browser drops focus to the body; in the second the call does nothing.',
      howToConfirm: [
        {
          tool: 'the Console and a breakpoint',
          steps: [
            'Log document.activeElement right after the focus call and again after the dialog is gone: an element inside the dialog and then the body, or never the opener, shows the call was wasted.',
            'Put a breakpoint on the focus call and step forward until the dialog is removed from the Elements panel.',
          ],
        },
        {
          tool: 'Timeline (this lab)',
          steps: [
            'Read the lines around the close: a setState line followed by a commit that unmounts the dialog shows when the dialog really goes.',
            'The return focus must come after that unmount commit, not before it.',
          ],
        },
      ],
      fix: 'Return focus after the dialog is gone, to an element that stays on the page: the opener, a toolbar button or a heading. Do not focus a node inside the closing dialog, and do not rely on the browser to pick a new target.',
    },
  ],
  concepts: ['semantic-dom'],
  lessons: ['i04', 'i12', 'a09'],
  learnMore: `I am learning React (intermediate level). Explain focus management for dialogs: moving focus in, trapping Tab, closing on Escape and returning focus to the opener. I understand useRef, DOM refs, effects and the Accessibility pane.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (no focus return at all, and returning focus too early), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
