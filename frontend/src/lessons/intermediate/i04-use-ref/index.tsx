// Lesson i04: useRef: DOM refs, focus and mutable values
// (docs/architecture/curriculum.md, Intermediate track;
// docs/architecture/lessons-m13-spec.md section i04). The demos live beside this
// file; the lesson text follows docs/architecture/lesson-spec.md sections 2, 5,
// 6, 10 and 11. A dialog moves focus in, keeps Tab inside it, closes on Escape
// and returns focus to the opener; a ref also holds a mutable value that must
// not schedule a render.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i04Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Some people use a keyboard instead of a mouse. For them, the focus ring is
        the pointer: whatever has focus is where typing and Enter go. When a dialog
        opens, that pointer should move into the dialog, so the person can start
        typing in the first field without hunting for it. While the dialog is open,
        Tab should walk around the controls inside it and not wander off to the page
        behind. Escape should close it. And when it closes, the focus ring should go
        back to the button that opened it, because that is where the person was.
      </p>
      <p>
        A ref is a name tag for a DOM node. You attach it to an element and React
        writes the real node into it once the element exists on screen. If you try to
        read the name tag before the element exists, there is nothing there yet: the
        ref is null. So the right moment is after the screen has been updated, in an
        effect or an event handler, not while the component is still working out what
        to show.
      </p>
      <p>
        A ref can also hold an ordinary value, such as a counter for how many times
        something happened. That value is remembered between renders, but changing it
        does not ask React to redraw the screen. That is useful for bookkeeping that
        nobody needs to see. If the screen must show the number, it has to be state.
      </p>
      <p>
        In the Good demo, the dialog moves focus to the first field, keeps Tab inside,
        closes on Escape and puts focus back on the button. The Bad demos read a ref
        before it is ready, drop focus on the page body when the dialog closes, and
        keep a click count in a ref so the screen never updates.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="use-ref">useRef</Term> returns the same object on every render:
        <code>{'{ current: value }'}</code>. Writing to <code>current</code> does not
        schedule a render, and the object survives re-renders and StrictMode&apos;s
        development double render. Use it for a value that must be remembered but is
        not part of the output, and for a <Term id="dom-ref">DOM ref</Term>, where{' '}
        <code>ref</code> on a host element makes React write the node into{' '}
        <code>current</code> after the commit.
      </p>
      <p>
        The timing is the whole point. During the first render the element does not
        exist yet, so <code>current</code> is <code>null</code>; after the commit it
        points at the node, and after the node is removed it is <code>null</code>{' '}
        again. Reading <code>current</code> during render therefore reads a value the
        render cannot rely on. Read it in an effect after the commit, or in a handler
        that runs after the user acts. The input in the Good demo is focused from an
        effect, which is why it works; the Bad variant reads the ref in the render
        body and catches the resulting <code>TypeError</code>.
      </p>
      <p>
        <Term id="focus-management">Focus management</Term> means deciding where focus
        is at each step. Opening a dialog moves it to the first control; closing the
        dialog puts it back on the opener. A <Term id="focus-trap">focus trap</Term>{' '}
        keeps Tab and Shift+Tab inside the dialog by wrapping from the last control to
        the first and back, and Escape closes the dialog. Without a trap, Tab walks
        into the page behind the dialog; without the return, focus falls to the page
        body when the focused button is removed.
      </p>
      <p>
        A <Term id="mutable-value">mutable value</Term> kept in a ref is deliberately
        outside the render output. The render counter in the Good demo is a
        diagnostic: it changes on every render, and nothing on screen waits for that
        change, so a render of its own would be wasted. It does bend a rule, though: the
        counter is written and read during render, which react.dev's useRef page says
        not to do, and with StrictMode on it counts both development passes. That is
        tolerable only for a diagnostic like this one. If a value is shown and must
        update, it belongs in state; that is exactly what the Bad &quot;ref instead of
        state&quot; variant gets wrong. The rule of thumb is ownership: state owns what
        the screen shows, a ref owns what only the code needs to remember.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: ref read during render</h3>
      <p>
        Select &quot;Bad: ref read during render&quot;. The panel shows an alert that
        says the render read the ref before the input existed:
        &ldquo;Cannot read properties of null (reading &apos;value&apos;)&rdquo;. The
        input itself is on screen, and the page did not crash, because the demo caught
        the error and displayed it.
      </p>
      <p>
        Why: a DOM ref is filled after the commit that creates the element. During the
        first render <code>inputRef.current</code> is still <code>null</code>, so
        reading <code>.value</code> throws. The reading belongs in an effect or a
        handler, after the node exists; the type checker would also have flagged the
        null if the demo had not silenced it with <code>!</code>.
      </p>

      <h3>Bad: focus lost when the dialog closes</h3>
      <p>
        Select &quot;Bad: focus lost when the dialog closes&quot;. Open the dialog,
        then press the Close button. The dialog disappears and focus falls to the page
        body; press Tab and focus does not go back to the Edit product button. Chrome
        carries on from the place where the removed dialog was, to the next control
        after it; other browsers or a screen reader may start somewhere else.
      </p>
      <p>
        Why: the dialog and its Close button are removed while one of them holds
        focus, and nothing remembers the button that opened the dialog. Focus has to
        be moved on purpose after the close; a ref to the opener and a focus call in
        the effect make the return explicit. This is the E2E wrong result of the
        lesson: <code>document.activeElement</code> is the body after the dialog
        closes.
      </p>

      <h3>Bad: counter kept in a ref</h3>
      <p>
        Select &quot;Bad: counter kept in a ref&quot;. Click &quot;Add one&quot; twice.
        The screen still says &quot;Clicks: 0&quot;, although the ref inside the
        component now holds 2.
      </p>
      <p>
        Why: a ref change does not schedule a render. Nothing tells React that the
        output is out of date, so the text never changes. A value the screen shows is
        state: <code>useState</code> re-renders and the new value reaches the screen.
        A ref is for a value the screen does not depend on.
      </p>

      <h3>Good: focus moved, trapped and returned</h3>
      <p>
        The Good variant focuses the first field when the dialog opens, wraps Tab and
        Shift+Tab inside it, closes on Escape, and puts focus back on the Edit product
        button. Its render counter is kept in a ref on purpose: it is a diagnostic, so
        changing it does not schedule the extra render a state copy would.
      </p>
    </div>
  );
}

export const i04Lesson: Lesson = {
  id: 'i04',
  track: 'intermediate',
  lab: 'shop',
  title: 'useRef: DOM refs, focus and mutable values',
  plainGoal:
    'Use a ref to reach a DOM node, move focus into a dialog, keep Tab inside it, close it on Escape and return focus to the opener; and hold a mutable value in a ref when changing it must not re-render the screen.',
  variants: i04Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'document.activeElement in the Console',
      steps: [
        'Open a dialog in the demo, then type document.activeElement in the Console: the Good variant reports the first input, the no-focus-return variant reports the opener button.',
        'Close the dialog and repeat: the Good variant reports the Edit product button, the bad one reports <body>.',
        'Log document.activeElement.tagName when the Console prints an input or button element and the name is unclear.',
      ],
    },
    {
      tool: 'Accessibility pane',
      steps: [
        'Select the dialog in the Elements panel and open the Accessibility pane: its role is dialog and its name comes from the heading.',
        'Re-open the dialog and watch where focus lands in the pane; a focused element is marked as focused.',
        'Tab through the controls and check that the focused element stays inside the dialog instead of moving to the page behind it.',
      ],
    },
    {
      tool: 'Keyboard-only walk',
      steps: [
        'Put the mouse away. Tab to the Edit product button, press Enter, and keep pressing Tab through every control in the dialog.',
        'Press Shift+Tab from the first control, then Escape; focus should come back to the button that opened the dialog.',
        'Repeat in the Bad variant and note the point where the browser takes focus out of the dialog or drops it on the page body.',
      ],
    },
  ],
  versions: {
    same: 'useRef, the ref object and its current value, and the rule that a ref change does not schedule a render are the same in React 18 and 19. Attaching a ref to a host element and filling it after the commit is also unchanged.',
    changed: {
      r18: 'To pass a ref through a function component to the input, the parent attached a ref and the child was wrapped in forwardRef; the child took (props, ref) and forwarded ref to the input.',
      r19: 'ref is a plain prop: the parent passes it like any other prop, the child reads it from props and gives it to the input. forwardRef is no longer needed for this.',
      note: 'useRef itself did not change; only the way a ref reaches a child DOM node did. Lesson a10 goes deeper into ref as a prop and useImperativeHandle.',
    },
    newIn19: true,
    source: 'https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop',
  },
  review: [
    {
      snippet: `function SearchBox() {
  const inputRef = useRef<HTMLInputElement>(null);
  const current = inputRef.current.value;
  return <input ref={inputRef} defaultValue="trowel" data-current={current} />;
}`,
      question: 'What happens on the first render of SearchBox?',
      choices: [
        'The read throws a TypeError, because the ref is still null before the commit that creates the input',
        'It reads an empty string and the input later fills itself in',
        'It reads "trowel", because defaultValue is known before the render',
      ],
      answer: 0,
      why: 'The ref is assigned after the commit, so during the first render inputRef.current is null and reading .value throws. Read the ref in an effect or an event handler, when the node exists, and guard the null case.',
    },
    {
      snippet: `function LikeButton() {
  const likes = useRef(0);
  return (
    <button onClick={() => { likes.current += 1; }}>
      Likes: {likes.current}
    </button>
  );
}`,
      question: 'The learner clicks the button three times. What is on screen?',
      choices: [
        'Likes: 0, because changing a ref does not schedule a render, so the screen never re-reads it',
        'Likes: 3, because the click handler updates the ref and React re-renders on every click',
        'Likes: 2, because the first click only creates the ref and later clicks count',
      ],
      answer: 0,
      why: 'The click mutates likes.current, but a ref change never tells React to render again. The value is remembered in the ref while the displayed output stays the one from the last render. A shown count needs useState.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain useRef: DOM refs, focus management in a dialog (moving focus in, trapping Tab, closing on Escape and returning focus to the opener), and mutable values that must not cause a render. I understand function components, props, useState, useEffect, render versus commit, and the DOM.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (reading a ref during render, and holding a value the screen shows in a ref instead of state), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['semantic-dom'],
  pitfalls: ['ref-current-is-null', 'focus-lost-after-close', 'widget-breaks-on-rerender'],
  // The section names the describe and inspect steps.
  troubleshooting: {
    describe:
      'Describe: expected, after opening the dialog focus sits in the first field, Tab stays inside, Escape closes it and focus returns to the Edit product button. Actual, in the no-focus-return variant, closing the dialog leaves focus on the page body and the next Tab does not return to the Edit product button; in the ref-read variant the render shows "Cannot read properties of null (reading \'value\')"; in the ref-counter variant the screen keeps showing 0 after clicks.',
    inspect:
      'Inspect: read document.activeElement in the Console after each step (the input, the opener, or body). In React DevTools > Components open the demo and read its hooks: useRef shows the current object, so a DOM ref is null during the first render and an object with current set after the commit; the ref counter shows 2 while the screen shows 0. In the Elements > Accessibility pane confirm the dialog role and where the focused element is, and in the source check whether the ref is read during render, written in an event handler, or read after the commit in an effect.',
  },
};
