// Lesson r02: Reading a component top to bottom (docs/architecture/
// curriculum.md, Reading & Reviewing track; docs/architecture/
// lessons-m8-spec.md section r02). The demos live beside this file; the lesson
// text follows docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11.
// A component is read in the order its code is written: props, state, derived
// values, effects, handlers, JSX; each part has one question to ask.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r02Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A component is a recipe card, and the top-to-bottom order is the order you read
        the card before you cook. First come the ingredients the kitchen hands you. Then
        come the things the cook keeps on the counter and changes while working. After
        that come the amounts you work out from them, the steps you keep in time with
        something outside the kitchen, the actions that happen when someone presses a
        button, and finally the plate you serve.
      </p>
      <p>
        This lesson uses those six parts as a fixed reading order: the values handed in
        (props), the values the component remembers (state), the values it can work out
        (derived values), the steps that stay in step with the outside world (effects), the
        actions (handlers), and what is shown (JSX). At each part you ask one question, so
        reading turns into checking.
      </p>
      <p>
        The Good demo shows a <code>CartPanel</code> split into the six parts, each with a
        colour, a word label and its question. The Bad demo shows a tangled version of the
        same panel. Read it with the same six questions and three problems appear: a total
        kept in two places, a button handler that changes data it was given, and an empty
        cart that shows a stray <code>0</code>.
      </p>
      <p>
        The reading order does not depend on the bugs. That is the point: the same walk
        finds the problems, and the Good component passes because each part answers its
        question cleanly.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        Read a component in the order its code is written, not in the order its bugs
        appear. The props at the top say what the component is given; the state hooks say
        what it remembers between renders. The values calculated from those two are{' '}
        <Term id="derived-value">derived values</Term>: they can be worked out again on
        every render, so a copy stored in state is a second owner. The effects come after
        that, then the <Term id="handler">handlers</Term> that run when the reader acts,
        and the JSX at the bottom is the{' '}
        <Term id="render-output">render output</Term> for the current props and state.
      </p>
      <p>
        Each part has one question. Props and state: who owns this? A derived value: could
        it be calculated during render? An effect: what does it sync with, and where is the
        cleanup? A handler: what state does this change, and is that state owned here? JSX:
        what is shown when the cart is empty, loading or in error? A handler that writes to
        props changes data it does not own; a total kept in state needs a second update to
        stay equal to the items.
      </p>
      <h3>Checklist: questions to ask at each part</h3>
      <ul>
        <li>
          <strong>Props:</strong> who owns this value, and does the component only read it?
        </li>
        <li>
          <strong>State:</strong> who owns this value, and who is allowed to write it?
        </li>
        <li>
          <strong>Derived values:</strong> could this be calculated from props or state
          instead of stored again?
        </li>
        <li>
          <strong>Effects:</strong> what does it sync with, and where is the cleanup that
          stops it?
        </li>
        <li>
          <strong>Handlers:</strong> what state does this change, and does it call the owner
          instead of writing to props?
        </li>
        <li>
          <strong>JSX:</strong> what is shown when the data is empty, loading or in error?
        </li>
      </ul>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: tangled component</h3>
      <p>
        The demo shows the code of a component that looks ordinary: a cart list, a coupon
        input, a total and a Remove button. The code is text and does not run, so what
        follows is what reading it tells you. Run the six questions, then &quot;Show
        findings&quot; marks three problems.
      </p>
      <h4>Finding 1: derived value out of sync</h4>
      <p>
        Click &quot;Show findings&quot; and the first finding says the total is stored in
        state and synced by an effect. The total is computed from <code>props.items</code>{' '}
        and the coupon and then written with <code>setTotal</code>; the first render shows
        the old value (0 on mount) and a second render follows the effect. It gets worse
        after Remove: the handler changes the same array, the effect sees no new{' '}
        <code>props.items</code>, and the old total stays on screen. Why: a calculated value
        has two owners once it is copied into state, and the effect only keeps the copies
        equal when its dependencies change.
      </p>
      <h4>Finding 2: handler mutates props</h4>
      <p>
        The second finding is in <code>handleRemove</code>: it calls{' '}
        <code>props.items.splice(index, 1)</code>. Removing an item changes the parent&apos;s
        array without the parent deciding to change it, and the component only renders again
        because <code>setRemovedId</code> happens to run. Why: props are read-only; the
        component that owns the array is the one that must update it.
      </p>
      <h4>Finding 3: an &amp;&amp; with a number</h4>
      <p>
        The third finding is in the JSX: <code>{'{props.items.length && (...)}'}</code>{' '}
        renders the left side when the list is empty, so an empty cart shows a lone{' '}
        <code>0</code> where the empty message belongs. Why: <code>&&</code> returns its
        left operand when that operand is falsy and <code>0</code> is falsy but still
        renderable; the code meant &quot;more than zero items&quot;.
      </p>
    </div>
  );
}

export const r02Lesson: Lesson = {
  id: 'r02',
  track: 'reading',
  lab: 'shop',
  title: 'Reading a component top to bottom',
  plainGoal:
    'Read a component in a fixed order - props, state, derived values, effects, handlers, JSX - and ask one question at each part, so a tangled component shows its bugs before the demo runs.',
  variants: r02Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'The editor outline view',
      steps: [
        'Open the component and use the editor outline (or the breadcrumb) to list its functions and hooks in the order they appear in the file.',
        'Mark the six parts in the margin: props, state, derived values, effects, handlers and JSX. If the outline is missing, read top to bottom and mark the same six parts.',
        'Read the parts in that order and write the question beside each one; a value that appears in two parts, or a handler that writes to props, is the part to look at first.',
      ],
    },
    {
      tool: 'React DevTools > Components > hooks list',
      steps: [
        'The CartPanel in this demo is text and does not run. In your own running app, select the component in React DevTools and read the Hooks panel from top to bottom: it follows the order of the hooks in the file.',
        'Change the data and watch the values: a total that sits in its own state hook, next to the data it is calculated from, is a second copy. If it stays old after the data changed, look for a mutation.',
        'A good version has no total hook: the value is calculated during render, so it cannot fall behind.',
      ],
    },
  ],
  versions: {
    same: 'The reading order and the questions are the same in React 18 and 19: props, state, calculated values, effects, handlers and JSX are the same parts of a function component in both versions. Neither version needs state for a value you can work out from props, and an effect still runs after commit with its cleanup before the next run and on unmount. react.dev gives the same advice on its "You Might Not Need an Effect" page for both versions.',
    source: 'https://react.dev/learn/you-might-not-need-an-effect',
  },
  review: [
    {
      snippet: `const [total, setTotal] = useState(0);

useEffect(() => {
  setTotal(items.reduce((sum, item) => sum + item.price, 0));
}, [items]);`,
      question:
        'The cart shows the old total for a moment and renders twice after every change. Which part of the reading finds the cause?',
      choices: [
        'The derived values part: total can be calculated from items during render, so the state and the effect are a second copy',
        'The props part: items should have been kept in state instead',
        'The JSX part: the list is missing a key',
      ],
      answer: 0,
      why: 'A total can be computed from items on every render. Storing it in state creates a second owner, and the effect exists only to copy the items into it, which costs a render and shows a stale total in between.',
    },
    {
      snippet: `function handleRemove(id: string) {
  const index = items.findIndex((item) => item.id === id);
  items.splice(index, 1);
  setRemovedId(id);
}`,
      question:
        'Removing an item changes the parent list even though the parent never updated its state. Which question catches it?',
      choices: [
        'Who owns this? The handler mutates the items prop instead of calling onRemove, which the owner supplies to change its state',
        'Could this be calculated? The findIndex result should be in state',
        'What is shown when empty? The list has no empty message',
      ],
      answer: 0,
      why: 'The items array is a prop, so the parent owns it. splice writes to that shared array directly; the fix is to call onRemove(id) and let the owner create the new array.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read a component top to bottom: props, state, derived values, effects, handlers and JSX, and the question to ask at each part.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership', 'pure-render', 'effects-sync'],
  pitfalls: ['derived-value-out-of-sync'],
  // Only the two steps the lesson section names: inspect the value at its
  // owner, then test the smallest change.
  troubleshooting: {
    inspect:
      'Follow total through the code: items is a prop, total is a separate state value, and only the effect writes it. handleRemove changes the items array in place, so [props.items, coupon] does not change, the effect does not run again and total keeps its old value.',
    hypothesis:
      'Delete the total state and the effect, then calculate the total during render from items and the coupon. A remove then shows the right total in the same render, and the extra render disappears. Then call onRemove instead of mutating items, and compare the list length with > 0.',
  },
};
