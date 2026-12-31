// Lesson i08: Custom hooks and the rules of hooks
// (docs/architecture/curriculum.md, Intermediate track;
// docs/architecture/lessons-m14-spec.md section i08). The demos live beside
// this file; the lesson text follows docs/architecture/lesson-spec.md sections
// 2, 5, 6, 10 and 11. A custom hook wraps repeated logic and keeps its state
// per component; the Bad variants call a hook conditionally and expect one
// shared state from a hook used twice.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i08Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A custom hook is a recipe card. React&apos;s built-in steps, called
        hooks, are the ingredients and instructions: keep a value, remember a
        draft, react to a click. Write those steps on your own card, give the
        card a name that starts with &ldquo;use&rdquo;, and any kitchen can
        follow it. The card holds the method; it does not hold anyone&apos;s
        dinner.
      </p>
      <p>
        That last part matters. Two panels can follow the same card and still
        cook their own meal: each panel gets its own message list and its own
        draft. The Good demo shows this. Both panels call the same custom hook,
        so both work the same way; sending a message in the Inbox leaves the
        Digest exactly as it was.
      </p>
      <p>
        The rules for the card are simple to say and easy to break. Follow the
        steps in the same order every time. Do not skip a step just because
        today you do not need it: if step two is missing, everything after it
        moves up one place, and React reads step three&apos;s value out of step
        two&apos;s slot. The first Bad demo does exactly that: a draft step that
        only appears while the draft box is shown. Hide the box and the list
        shifts; React stops with an error instead of guessing. The second Bad
        demo repeats a different mistake: two panels expect the recipe card to
        hold one shared dinner list. It does not, so the Inbox count rises while
        the Digest count stays put.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="custom-hook">custom hook</Term> is a function whose name
        starts with <code>use</code> and that calls other hooks. It is not a new
        kind of state or a shared store: React runs its hooks as part of the
        calling component, so the hook&apos;s <code>useState</code> calls become
        part of that component&apos;s hook list. Two components that call{' '}
        <code>useRoomMessages</code> therefore get two independent message lists
        and two drafts. The Good demo relies on this: its Inbox and Digest both
        call the hook, and each keeps its own state.
      </p>
      <p>
        The <Term id="rules-of-hooks">rules of hooks</Term> keep that list
        stable. Call hooks at the top level of a component or custom hook, not
        inside a condition, a loop, a nested function or after an early return.
        React stores hooks in call order, so the <Term id="hook-order">hook
        order</Term> is the map from a hook call to the state stored for it. In
        the Bad hook-in-condition demo the draft box is shown, so the component
        calls messages (slot 1), draft (slot 2) and scroll (slot 3). Hiding the
        box skips the draft call: messages (slot 1) and scroll (slot 2). React
        compares the hook count with the previous render, finds fewer hooks, and
        throws &quot;Rendered fewer hooks than expected. This may be caused by an
        accidental early return statement.&quot; The demo&apos;s table names the
        shift before the error boundary shows that message.
      </p>
      <p>
        The second Bad demo is not a rules violation at all; it is a wrong
        mental model. Each call of <code>useRoomMessages</code> runs its own{' '}
        <code>useState</code>, so the Inbox and the Digest never share a list.
        A custom hook shares logic, not state. To share state, the value has to
        live in a common parent and be passed down, or be supplied through a
        context. The{' '}
        <Term id="rules-of-hooks">rules of hooks</Term> also make the lint rule
        possible:{' '}
        <code>react-hooks/rules-of-hooks</code> reports a hook called
        conditionally or after an early return while the code is being written,
        before the browser runs it.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: a hook inside a condition</h3>
      <p>
        Select &quot;Bad: a hook inside a condition&quot;. The demo starts with
        the draft box shown and the component calls three hooks. Click
        &quot;Hide draft box&quot;: a table appears that says slot 2 was
        &apos;draft&apos;, now &apos;scroll&apos;, then the error boundary shows{' '}
        <em>Rendered fewer hooks than expected</em>. The page stays up because
        the demo catches the error in its own boundary.
      </p>
      <p>
        Why: the draft <code>useState</code> only runs while{' '}
        <code>showDraft</code> is true. On the next render it is false, so the
        hook is skipped and every hook after it moves up one slot. React matches
        a hook&apos;s state by its position in the list, not by its name, so it
        sees a different number of hooks than the previous render and stops
        instead of handing the draft&apos;s state to the scroll hook.
      </p>

      <h3>Bad: a custom hook does not share state</h3>
      <p>
        Select &quot;Bad: a custom hook does not share state&quot; and click
        &quot;Add a message to Inbox&quot;. The Inbox count goes from 2 to 3,
        while the Digest count stays at 2. Both panels call the same hook with
        the same room, so the learner expects one list, but the two panels show
        different values.
      </p>
      <p>
        Why: each call of <code>useRoomMessages</code> runs its own{' '}
        <code>useState</code>. A custom hook is a function that reuses logic; it
        does not create a single shared place for state. The Inbox updates the
        state of its own call, and the Digest reads the state of its own call.
        Sharing would need the message list to live in a parent and travel down
        as props, or to be provided through a context.
      </p>

      <h3>Good: one hook, two independent panels</h3>
      <p>
        The Good variant gives both panels the same custom hook and each panel
        still gets its own state. Type in the Inbox, send, then type in the
        Digest: each message list grows on its own, and both panels keep the
        same hook list on every render. The State tab shows the two hooks for
        each panel, and their values change independently.
      </p>
    </div>
  );
}

export const i08Lesson: Lesson = {
  id: 'i08',
  track: 'intermediate',
  lab: 'chat',
  title: 'Custom hooks and the rules of hooks',
  plainGoal:
    'Write a custom hook for repeated logic, keep its state per component, and call hooks in the same order on every render.',
  variants: i08Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'The hooks lint rule',
      steps: [
        'In your editor, look for the react-hooks/rules-of-hooks squiggle on a useState, useEffect or custom hook call inside an if, a loop or after a return. This app switches the rule off in its own *.bad.tsx files, so to see it for the Bad demo, copy that code into a file whose name does not end in .bad.tsx.',
        'Read the message: it names the hook and says it is called conditionally. That is the same bug the Bad hook-in-condition demo shows at runtime.',
        'Fix it by moving every hook call to the top of the component or custom hook, and guard only the value or the JSX that needs the condition.',
      ],
    },
    {
      tool: 'React DevTools hooks list',
      steps: [
        'Open React DevTools > Components, select the component that changes, and open its Hooks panel.',
        'In the Good demo select each panel: both list the same hooks, and their state values change independently while the hook list stays the same.',
        'In the Bad hook-in-condition demo read the hook list of ConditionalHooks before the toggle: three State entries. The toggle replaces that component with the error box, so compare the list with the table in the demo to see which slot would have moved.',
      ],
    },
    {
      tool: 'The error text',
      steps: [
        'Read the Console or the demo error box: "Rendered fewer hooks than expected" or "Rendered more hooks than during the previous render".',
        'In the Console find the line "The above error occurred in the <ConditionalHooks> component" (your own component has its own name there); that component, or a custom hook it calls, is calling hooks a different number of times.',
        'Read that function top to bottom for a hook inside an if, a loop or after a return, then make the hook call unconditional.',
      ],
    },
  ],
  versions: {
    same: 'Custom hooks, the rules of hooks and the hook-count errors are the same in React 18 and 19. A component or custom hook must call the same hooks in the same order on every render, and React compares the hook count between renders; hooks run as part of the calling component in both versions.',
    source: [
      'https://react.dev/learn/reusing-logic-with-custom-hooks',
      'https://react.dev/reference/rules/rules-of-hooks',
    ],
  },
  review: [
    {
      snippet: `function useTimer(active) {
    const [label] = useState('Seconds');
  if (active) {
    const [seconds, setSeconds] = useState(0);
    useEffect(() => {
      const id = setInterval(() => setSeconds((s) => s + 1), 1000);
      return () => clearInterval(id);
    }, []);
        return label + ': ' + seconds;
  }
  return label + ': 0';
}

function Stopwatch({ active }) {
    const text = useTimer(active);
  return <p>{text}</p>;
}`,
      question:
        'Starting the stopwatch makes React throw "Rendered more hooks than during the previous render". Why?',
      choices: [
        'The active prop changes the component type, so React remounts the stopwatch',
        'useTimer calls useState and useEffect only while active is true, so the hook list changes between renders',
        'React does not allow useState or useEffect inside a custom hook',
      ],
      answer: 1,
      why: 'With active false, useTimer calls only the first useState. When active becomes true the same component calls two more hooks than before, so React cannot match their state to earlier slots and throws. The fix is to call both hooks unconditionally and use the active value inside them, or to return early from the effect after the hooks.',
    },
    {
      snippet: `function useCartCount() {
  const [count, setCount] = useState(0);
  return { count, add: () => setCount((c) => c + 1) };
}

function Header() {
  const { count } = useCartCount();
  return <span>Items: {count}</span>;
}

function CartButton() {
  const { count, add } = useCartCount();
  return <button onClick={add}>Items: {count}</button>;
}`,
      question:
        'Clicking the button raises the button count, but the header stays at 0. Why?',
      choices: [
        'A custom hook shares logic, not state: each call gets its own useState, so the header and the button keep separate counts',
        'useState is asynchronous, so the header updates on a later render',
        'Sibling components cannot read the same state, so React ignores the second call',
      ],
      answer: 0,
      why: 'useCartCount is a function that calls useState; each component that calls it gets its own hook slot and its own count. The button updates its own copy, and the header reads a different copy. To share one count, lift the state into a common parent and pass count and add down as props.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain custom hooks, the rules of hooks and the hook order React uses to match state to hook calls. I understand function components, props, state, rendering, useState, useEffect and the dependency array.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a hook called inside a condition, and two components expecting a custom hook to share state), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['snapshot'],
  pitfalls: ['hooks-count-changed'],
  // The section names the inspect and prevent steps.
  troubleshooting: {
    inspect:
      'Inspect: select the component in React DevTools > Components and open its Hooks panel. Note the list before the action. After the crash the component has been replaced by the error boundary, so compare that list with the code: which hook call would be skipped or added by the action? In the Bad hook-in-condition demo the table shows the slot that changes owner.',
    prevent:
      'Prevent: keep every hook call at the top level of the component or custom hook and let the react-hooks/rules-of-hooks lint rule fail the build. In the demo, move the draft useState out of the if and guard only the input; the hook list then stays the same while the draft box is shown or hidden.',
  },
};
