// Lesson b14: semantic HTML and accessibility (docs/architecture/
// lessons-m7-spec.md section b14 and section 0). The demos live beside this
// file; the lesson text follows docs/architecture/lesson-spec.md sections 2, 5,
// 6 and 11. The Good demo uses the elements that already carry the behaviour;
// the Bad demos put onClick on a div, half-fix it with tabIndex, and remove an
// anchor's href and focus outline.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b14Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Imagine a door with a handle. Everyone can see how to open it: a hand, a
        hook, a stick all work. Now imagine a smooth wall with a hidden latch that
        only a mouse can press. The door is still there, but the people who cannot
        use a mouse are left outside. A real button is the handle. A div with
        onClick is the hidden latch.
      </p>
      <p>
        Semantic HTML means choosing the element that already says what the thing
        is: a button for an action, a link for going somewhere, a label for an
        input. The browser gives these elements their behaviour for free. A real
        button can be reached with Tab, pressed with Enter or Space, and a screen
        reader announces &quot;button&quot; and its name. A div is a plain box. It
        can look like a button and react to a click, but it has no role, no tab
        stop and no key handling.
      </p>
      <p>
        Accessibility means the page works for people who use a keyboard, a screen
        reader, a switch or another input instead of a mouse. The Good demo uses a
        real button for each product, labels every quantity input, makes
        &quot;Details&quot; a real link with an href, and keeps a visible focus
        outline. The cart line is a polite live region, so the new count is
        announced without moving focus.
      </p>
      <p>
        The three Bad demos are the ways a clickable box stops being a control. In
        the first, a div with onClick only works with the mouse. In the second,
        tabIndex and an Enter handler are a half-fix: Tab reaches it, but Space
        still does nothing and it is still not a button. In the third, an anchor
        without an href is not a link and not focusable, and its outline: none would
        hide the focus indicator on that element if it could take focus.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        In HTML, the tag decides the semantics. A <code>&lt;button&gt;</code> has
        the button role, sits in the sequential focus order, and the browser turns
        Enter and Space into a click. An <code>&lt;a&gt;</code> with a valid{' '}
        <code>href</code> has the link role and is focusable; without{' '}
        <code>href</code> it is a plain inline box with no tab stop, and HTML gives it no link
        role (Chrome may still report &quot;link&quot; when it has a click handler). A{' '}
        <code>&lt;div&gt;</code> or <code>&lt;span&gt;</code> has the generic role,
        so an onClick handler on it is invisible to the keyboard and to assistive
        technology. <Term id="semantic-html">Semantic HTML</Term> means using the
        element whose meaning matches the job, so this behaviour comes from the
        element instead of being rebuilt by hand.
      </p>
      <p>
        The <Term id="role">role</Term> is what the platform and the{' '}
        <Term id="accessibility-tree">accessibility tree</Term> expose for an
        element: button, link, textbox, generic. The{' '}
        <Term id="accessible-name">accessible name</Term> is the text a{' '}
        <Term id="screen-reader">screen reader</Term> announces with that role. A
        button takes its name from its contents or from <code>aria-label</code>;
        an input takes it from the <code>&lt;label&gt;</code> associated with it,
        and a placeholder is only a last-resort fallback, not a label. <Term id="accessibility">Accessibility</Term>{' '}
        is the property that these roles, names, focus stops and key behaviours
        are available to every input method, not just a pointer.
      </p>
      <p>
        Focus is the element that receives keyboard input right now. When Tab
        reaches a focusable element, the browser draws a{' '}
        <Term id="focus-outline">focus outline</Term>. <code>outline: none</code>{' '}
        without a replacement hides that indicator, so a keyboard user loses the
        only sign of where they are. React does not add any of this: it renders
        the element you write. A <code>&lt;button&gt;</code> in JSX is a real
        button; a <code>&lt;div onClick&gt;</code> is still a generic box in React
        18 and 19 alike.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: div with onClick</h3>
      <p>
        Select the Bad &quot;div with onClick&quot; variant and press Tab from the
        &quot;Details&quot; link. Focus moves to &quot;View cart&quot; and skips
        &quot;Add to cart&quot; entirely. With the mouse the count still goes up,
        which is what hides the bug. In the Accessibility pane that div has the
        generic role, no name and no tab stop, so a screen reader does not
        announce it as a button.
      </p>
      <p>
        Why: a div has no role, is not in the Tab order and has no key handling.
        onClick only listens for a pointer click, so Enter and Space never reach
        it. The element looks like a button, but none of the behaviour is there.
      </p>

      <h3>Bad: tabIndex half fix</h3>
      <p>
        Select the Bad &quot;tabIndex half fix&quot; variant. Tab now reaches
        &quot;Add to cart&quot; and Enter adds an item. Press Space instead: the
        count does not change, and the page scrolls. The Accessibility pane still
        shows the generic role, not a button.
      </p>
      <p>
        Why: <code>tabIndex={'{0}'}</code> adds a tab stop and the onKeyDown
        handler copies Enter, but the role and the full activation model are still
        missing. Space is part of what a button is, not an optional extra. A real{' '}
        <code>&lt;button&gt;</code> has all of it already.
      </p>

      <h3>Bad: link without href</h3>
      <p>
        Select the Bad &quot;link without href&quot; variant and press Tab from the
        top of the demo: focus lands on &quot;View cart&quot; and skips
        &quot;Add to cart&quot;. In Chrome the Accessibility pane can still call the
        anchor a link, because it has a click handler, but it is not focusable. Its
        inline <code>outline: none</code> applies to this anchor only: &quot;View
        cart&quot; keeps its focus outline.
      </p>
      <p>
        Why: <code>href</code> is what makes an anchor a link and puts it in the
        Tab order. Without it the anchor is a plain inline box with an onClick
        handler, useful only to the mouse. The <code>outline: none</code> is a second
        mistake waiting: if someone adds an <code>href</code>, the link takes focus
        and the user cannot see it.
      </p>
    </div>
  );
}

export const b14Lesson: Lesson = {
  id: 'b14',
  track: 'beginner',
  lab: 'shop',
  title: 'Semantic HTML and accessibility: div vs button',
  plainGoal:
    'Tab through a shop with real buttons, labels and links, then see how a div with onClick, a half-fix with tabIndex and a link without href leave keyboard and screen-reader users behind.',
  variants: b14Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Tab through the demo',
      steps: [
        'Click at the top of the page, then press Tab repeatedly through the Good demo: each control gets a visible outline.',
        'Switch to the Bad "div with onClick" variant and Tab again: focus goes from "Details" to "View cart" without stopping on "Add to cart".',
        'Click the div with the mouse (the count goes up), then press Enter and Space: the count does not change, because the div cannot take focus and handles no keys.',
        'Switch to the Good demo, focus "Add to cart" and press Enter, then Space: the cart count changes both times.',
      ],
    },
    {
      tool: 'DevTools Accessibility pane / accessibility tree',
      steps: [
        'Open the Elements panel, select the Good "Add to cart" button and read the Accessibility pane: role button, name "Add to cart: Dawn Watch", and it is focusable.',
        'Select the Bad div and compare: role generic, no button name, not focusable, and no keyboard behaviour.',
        'Select the Bad anchor without href: it is not focusable and has no tab stop. Chrome may still show the role link because of its onClick handler, so check focusable, not only the role.',
      ],
    },
    {
      tool: 'Lighthouse accessibility audit',
      steps: [
        'Open DevTools > Lighthouse, choose the Accessibility category and run the audit on the page.',
        'Read the failing items, such as a control without an accessible name. The automatic audits do not detect a click handler on a div or a removed focus outline, so a high score does not clear these Bad demos.',
        'Fix a finding with the semantic element, then rerun the audit and watch the item disappear.',
      ],
    },
    {
      tool: 'eslint-plugin-jsx-a11y lint rule set (not installed in this repo, owner decision 2026-12-04)',
      steps: [
        'In a code base that installs eslint-plugin-jsx-a11y, the click-events-have-key-events and no-static-element-interactions rules flag a div with onClick.',
        'The anchor-is-valid rule flags an anchor with onClick and no href, but no rule in the plugin reads CSS, so outline: none is not reported.',
        'This repo does not install the plugin; until it does, the keyboard check and the Accessibility pane are the way to catch these bugs.',
      ],
    },
  ],
  versions: {
    same: 'Semantic HTML and the accessibility tree are browser features, not React features. In React 18 and 19 alike, React renders the element you write: a <button> is a real focusable button with Enter and Space activation, and a <div onClick> is a generic box with none of it. The fix is the same in both versions: use the element that already has the role, the tab stop and the keyboard behaviour. React adds no accessibility behaviour of its own.',
    source: [
      'https://react.dev/reference/react-dom/components/common#applying-css-styles',
      'https://react.dev/learn/writing-markup-with-jsx',
    ],
  },
  review: [
    {
      snippet: `function Add() {
  return <div onClick={addOne}>Add to cart</div>;
}`,
      question: 'Why can a keyboard user not add an item?',
      choices: [
        'The div has no button role, no tab stop and no key handling',
        'The onClick handler needs to be async',
        'The text must be inside a <span> for the browser to see it',
      ],
      answer: 0,
      why: 'A div has none of the button behaviour. Use <button type="button" onClick={addOne}> so the browser supplies the role, the tab stop and Enter/Space activation.',
    },
    {
      snippet: `function Add() {
  return (
    <button type="button" onClick={addOne}>
      <img src="cart.svg" alt="" />
    </button>
  );
}`,
      question: 'A screen reader announces only "button", with no name. What is missing?',
      choices: [
        'The button has no accessible name: the image has an empty alt and there is no text or aria-label',
        'The button needs a tabIndex so it can be reached',
        'The image needs an href so the button can be activated',
      ],
      answer: 0,
      why: 'An accessible name comes from the content. An image with alt="" contributes nothing, so the button has no name. Give it visible text or an aria-label such as "Add to cart".',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain semantic HTML and accessibility, starting with div vs button. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a div with onClick, and an anchor without href or a control without an accessible name), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['semantic-dom'],
  pitfalls: [
    'cant-reach-with-tab',
    'screen-reader-says-nothing',
    'focus-outline-gone',
    'input-without-label',
  ],
  // The section names describe (keyboard steps), locate and prevent; they are
  // filled in for the "div with onClick" bug.
  troubleshooting: {
    describe:
      'Expected: pressing Tab from "Details" reaches "Add to cart", and Enter or Space adds an item. Actual: focus jumps from "Details" to "View cart", the div never takes focus, and Enter or Space does nothing while a mouse click still adds an item.',
    locate:
      'The Shop\'s "Add to cart" control is a <div onClick> in div-onclick.bad.tsx, not a <button>. The Elements panel shows a div with no role or tabindex, and the Accessibility pane shows the generic role with no button name.',
    prevent:
      'Use a <button type="button"> for actions and an <a href> for navigation; put the text inside the element so it has an accessible name, keep the focus outline visible, and test each control with Tab, Enter and Space, not only with the mouse.',
  },
};
