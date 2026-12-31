// Lesson a09: Portals, bubbling and accessible dialogs (docs/architecture/
// lessons-m16-spec.md section 0 and section a09, docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11, docs/architecture/curriculum.md
// the advanced "portals" line and the "The DOM is for everyone" mental model).
// The demos live beside this file. The Good demo portals a settings dialog into
// a node it owns and gives it role, aria-modal, a labelled title, a focus trap
// and focus return. The first Bad demo measures "outside" with the DOM tree and
// closes the dialog on an inside click; the second draws a dialog with a plain
// div, so assistive technology never learns that a dialog opened.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a09Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Imagine a small settings card on a desk. You press its button and a
        dialog appears in the middle of the room, on a separate sheet of paper
        laid over everything. The card is still underneath, but the dialog looks
        like it comes from somewhere else. That is a portal: React draws the
        dialog in another part of the page, while the code that owns it is still
        the card.
      </p>
      <p>
        The separate sheet creates a puzzle. You click a button on the sheet,
        and the card underneath reacts too, as if the click travelled down
        through the card. React sends the click along its own component tree,
        not along the page structure you see in the browser. So a check that
        looks only at the page structure can decide &quot;that click was
        outside&quot; when it was really inside the dialog, and close the very
        thing you were using.
      </p>
      <p>
        The other half of a dialog is not visual at all. To a screen reader, a
        styled box is just a box. It becomes a dialog when it carries a dialog
        role, a name, a statement that the rest of the page is inactive, and
        code that moves the keyboard focus inside it, keeps Tab there, and puts
        focus back on the button that opened it. The Good demo does all of that;
        the two Bad demos each miss one part.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <code>createPortal(children, domNode)</code> renders{' '}
        <code>children</code> into <code>domNode</code> while keeping them in the
        React tree of the component that called it. The{' '}
        <Term id="portal">portal</Term> moves the DOM nodes only. React DevTools
        still shows the dialog under the component that rendered the portal, and
        an event from inside the dialog follows the React tree upwards. That is{' '}
        <Term id="event-bubbling">event bubbling</Term> through React&apos;s
        synthetic events: the listener on the React parent runs even when that
        parent is not an ancestor of the dialog in the DOM. The browser&apos;s
        own event still bubbles through the DOM too, from the dialog up to the
        portal host and beyond, so the two paths differ as soon as a portal is
        involved.
      </p>
      <p>
        This is why an outside-click check must be written carefully. Asking
        whether the clicked node is inside the parent&apos;s DOM node answers a
        DOM question, while React delivers the click along the React tree. A
        dialog portalled outside its card is &quot;outside&quot; by that DOM
        test for every click inside it. The usual fix is a backdrop that closes
        only when <code>event.target === event.currentTarget</code>, or a check
        against the dialog element itself, not against the parent&apos;s DOM
        subtree.
      </p>
      <p>
        A <Term id="modal-dialog">modal dialog</Term> is a dialog that blocks
        the rest of the page until it is dismissed. The ARIA attributes describe
        that state to assistive technology: <code>role=&quot;dialog&quot;</code>{' '}
        gives it the role, a labelled title gives it an accessible name, and{' '}
        <Term id="aria-modal">aria-modal</Term> tells a screen reader that the
        content outside is inactive. None of those attributes move focus or
        keep Tab inside; that is still code. A complete dialog moves focus to
        its first field when it opens, handles Tab and Shift+Tab at its edges,
        closes on Escape, and returns focus to the opener after the close.
      </p>
      <p>
        In the Good demo the portal target is a node the demo owns, inside the
        demo canvas and not <code>document.body</code>, so the demo&apos;s own
        unmount removes the dialog with everything else. The click log shows a
        click inside the dialog reaching the settings card through the React
        tree, while the Elements panel shows the dialog in the portal layer, not
        inside the card.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: an outside click closes the dialog</h3>
      <p>
        Select the Bad &quot;an outside click closes the dialog&quot; variant,
        open the dialog and click the sentence inside it. The dialog disappears.
        The log says the card&apos;s outside-click check saw a click outside its
        DOM node, although the click was inside the dialog. In the Elements
        panel the dialog is in the portal layer, not inside the settings card.
      </p>
      <p>
        Why: the card&apos;s click handler asks{' '}
        <code>card.contains(event.target)</code>. The dialog&apos;s DOM node
        lives in the portal layer, so that question is false for every click
        inside the dialog. React, however, bubbled the click from the dialog to
        the card through the React tree, so the card&apos;s handler ran at all.
        The handler measured the wrong tree. A backdrop that closes only when
        the click starts on the backdrop keeps the dialog open for clicks
        inside it.
      </p>

      <h3>Bad: an overlay without dialog semantics</h3>
      <p>
        Select the Bad &quot;an overlay without dialog semantics&quot; variant
        and open it. It looks like a dialog, but the Accessibility pane shows no
        dialog role and no accessible name for it; nothing announces that the
        page behind is inactive. Focus stays on the button behind the overlay;
        Tab reaches the overlay&apos;s field only because it comes next in the
        page, and after Close it carries on to the controls behind. Escape does
        nothing, and closing it with
        the mouse leaves focus on the page body.
      </p>
      <p>
        Why: the overlay and its panel are plain <code>div</code> elements. There
        is no <code>role=&quot;dialog&quot;</code>, no{' '}
        <code>aria-modal=&quot;true&quot;</code> and no{' '}
        <code>aria-labelledby</code>, so assistive technology has nothing to
        announce. There is also no focus code: no focus on open, no Tab trap and
        no focus return, so keyboard users are left behind. The visible heading
        is not a substitute; the role and the name have to be on the dialog
        element itself.
      </p>
    </div>
  );
}

export const a09Lesson: Lesson = {
  id: 'a09',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Portals, bubbling and accessible dialogs',
  plainGoal:
    'Render a widget settings dialog with createPortal into a node the demo owns, make it a real modal dialog with a name, a focus trap and focus return, and see why an outside-click check that reads the DOM tree closes the dialog on a click inside it.',
  variants: a09Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Elements panel (where the portal node lives)',
      steps: [
        'Open the Good dialog, right-click the dialog heading and choose Inspect. The dialog is inside the demo\'s portal layer, not inside the settings card\'s DOM.',
        'Compare the DOM parents with the React DevTools tree: the dialog is a DOM child of the portal layer and a React child of the component that rendered it.',
        'Do the same in the Bad "an outside click closes the dialog" variant before clicking: the dialog is already outside the card in the DOM, which is exactly what the broken check reads.',
      ],
    },
    {
      tool: 'React DevTools tree (where it sits in React)',
      steps: [
        'Select the dialog with the React DevTools picker and read "rendered by": it is the demo component (WidgetDialogDemo), which also renders the settings card, although the DOM puts the dialog outside the card.',
        'Click the text inside the Good dialog and watch the bubbling log: the card handler runs from a click that happened in the portal layer.',
        'In the Bad variant the same click reaches the same handler, and this time the handler closes the dialog.',
      ],
    },
    {
      tool: 'Accessibility pane',
      steps: [
        'Inspect the Good dialog: the Accessibility pane shows role dialog, the name "Widget settings" and aria-modal true.',
        'Inspect the Bad "an overlay without dialog semantics" panel: the pane shows no dialog role and no name (a plain div is generic and may be left out of the tree).',
        'Close the good dialog with Escape: focus returns to "Open widget settings". In the plain-div variant, focus never entered the overlay and does not come back.',
      ],
    },
  ],
  versions: {
    same: 'createPortal is available in React 18 and React 19 and behaves the same way: it renders its children into the given DOM node while keeping them in the React tree, so events from inside the portal bubble to React parents and not along the DOM parent chain. The dialog semantics come from the HTML and ARIA attributes, not from React: role="dialog", a labelled title and aria-modal work the same in both versions, and focus movement is still application code. In React 19 a ref callback may return a cleanup function, but that is not needed for this lesson.',
    source: 'https://react.dev/reference/react-dom/createPortal',
  },
  review: [
    {
      snippet: `function SettingsCard() {
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  function onClick(event: MouseEvent<HTMLDivElement>) {
    if (card.current && event.target instanceof Node && !card.current.contains(event.target)) {
      setOpen(false);
    }
  }

  return (
    <div ref={card} onClick={onClick}>
      <button onClick={() => setOpen(true)}>Open settings</button>
      {open && createPortal(<div role="dialog">Settings</div>, document.body)}
    </div>
  );
}`,
      question:
        'The dialog closes as soon as the user clicks anywhere inside it. What is the cause?',
      choices: [
        'The outside-click check reads the DOM tree, where the portalled dialog is not inside the card, while React bubbles the click through the card',
        'createPortal always unmounts its children when the parent re-renders',
        'The dialog needs another wrapper div inside document.body',
      ],
      answer: 0,
      why: 'The click from inside the dialog bubbles to the card in the React tree, so the handler runs. Its check then asks the DOM whether the target is inside the card; the portal content is a child of document.body, not of the card, so the check answers "outside" and closes the dialog. Compare the dialog element itself, or close only when the click target is the backdrop.',
    },
    {
      snippet: `function Overlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="panel">
        <p>Widget settings</p>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}`,
      question:
        'The overlay looks right, but keyboard and screen-reader users cannot use it as a dialog. Which change addresses the cause?',
      choices: [
        'Give the panel role="dialog", aria-modal="true" and a labelled title, and move focus in, trap Tab and return focus on close',
        'Add tabIndex={0} to the overlay so it can receive focus',
        'Raise the overlay with a larger z-index and a darker background',
      ],
      answer: 0,
      why: 'A div has no dialog role or accessible name, and aria-modal tells a screen reader that the rest of the page is inactive. tabIndex alone only makes the div focusable; it does not announce a dialog, name it, move focus into it, trap Tab or return focus. Z-index and colour change the picture only.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain portals, event bubbling through the React tree, and accessible modal dialogs. I understand components, props, state, effects, refs, focus and the accessibility tree.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an outside-click check that reads the DOM tree while the dialog is portalled, and a div overlay with no dialog semantics or focus handling), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['semantic-dom'],
  pitfalls: ['focus-lost-after-close'],
  // Section a09 names locate and order; they are filled in for the portalled
  // dialog, the wrong outside-click check and the plain-div overlay.
  troubleshooting: {
    locate:
      'Use the React DevTools picker on the dialog: the Components tree names the component that rendered it, while the Elements panel names the DOM parent (the portal layer). Those two parents differ on purpose. If a click handler on the card runs for a click in the dialog, the React tree explains it; if the dialog is missing from the accessibility tree, inspect the dialog element itself for role and aria-labelledby.',
    order:
      'Click the text inside the Good dialog and read the log in order: the click starts in the dialog, the backdrop handler sees a target inside the dialog and does nothing, then the card handler runs because the portal is a React child of the card. In the Bad variant the card handler runs at the same point but closes the dialog, because its DOM check ran after React had already delivered the event. The Elements panel DOM order never changes during the click, so a handler that disagrees with the React tree is measuring the DOM, not the event path.',
  },
};
