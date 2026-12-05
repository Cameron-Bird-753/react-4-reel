// Lesson b10: render and commit (docs/architecture/lessons-m6-spec.md section
// b10 and section 0). The demos live beside this file; the lesson text follows
// docs/architecture/lesson-spec.md sections 2, 5 and 6. The Good ticket desk
// makes its ticket number once; the Bad demos write during render and make a
// random number in render.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b10Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A cook reads the recipe before cooking: what goes in the pan, in what order, how
        long each step takes. Only when the dish is ready does the cook plate it and send it
        to the table. Reading the recipe is planning. Plating is the moment the kitchen
        changes something in the world.
      </p>
      <p>
        React works in two steps like that. The first step, render, is the recipe: React asks
        each component what the page should look like, using the current props and state, and
        gets back a description. The second step, commit, is plating: React takes the
        finished description and writes it to the real page. A render can be prepared and
        then thrown away, because React may read the recipe again before it plates anything.
        So reading the recipe must never send a bill. If reading it charged the customer, an
        extra read would overcharge them.
      </p>
      <p>
        The Good demo is a ticket desk. The ticket number is made once when the desk opens
        and kept in state. Typing a name reads the recipe again, and the ticket number stays,
        because the recipe only reads what is already there. The &quot;Sent events&quot; list
        is written when you click Send, because a click is a real action, not a rehearsal.
      </p>
      <p>
        The Bad demos break the rule. In the first, the recipe itself writes a &quot;page
        viewed&quot; line every time it is read, so typing fills the list with lines you never
        sent. In the second, the recipe makes a new random ticket number each time it is
        read, so the number changes when you type your name.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        React updates the page in two phases. The <Term id="render">render</Term> phase calls
        each component function and builds a tree of elements from its props and state. React
        may call a component more than once before one commit, and it may throw a render away
        and try again; React 19 does not promise that one render call equals one visible
        change. The <Term id="commit">commit</Term> phase applies a finished tree to the DOM,
        once per reconcile, after the render has succeeded.
      </p>
      <p>
        Because of that, a render must be a{' '}
        <Term id="pure-function">pure function</Term> in the React sense: the same props and
        state must produce the same output, and the call must not change anything outside
        itself. A <Term id="side-effect">side effect</Term> is any such change: writing a log,
        sending data, reading or writing the document, reading the clock, calling{' '}
        <code>Math.random</code>. Side effects belong in event handlers, which React runs in
        response to a real action, or in effects, which run around commit; the render phase
        only calculates.
      </p>
      <p>
        In development, <Term id="strict-mode">StrictMode</Term> calls each component&apos;s
        render twice and runs mount effects twice, so an impure render shows itself sooner.
        The Timeline marks the extra render line &quot;(dev-only re-run)&quot;; production
        builds are not affected. The double call is a check, not a bug to remove.
      </p>
      <p>
        The Good demo keeps the ticket number in a <code>useState</code> initializer, so it is
        made once per mount and a later render reads it from state; the name input only
        changes state, and the click handler appends to the sent list. The Bad
        &quot;side effect in render&quot; demo pushes into a module-level array while the
        component function runs. That write happens in the render phase, so every render,
        including a dev-only re-run, adds a line. The Bad &quot;random in render&quot; demo
        calls <code>Math.random()</code> in the component body, so the output depends on
        something other than props and state; typing the name triggers a render and a new
        ticket number.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: a side effect in render</h3>
      <p>
        Select the Bad &quot;a side effect in render&quot; variant and type a name. The
        &quot;Sent events&quot; count grows with every keystroke, while &quot;Send clicks&quot;
        stays 0. With StrictMode on, each keystroke adds two &quot;page viewed&quot; lines:
        the extra development render writes too, and the Timeline marks that render
        &quot;(dev-only re-run)&quot;. Click Send once: the click adds its own &quot;sent&quot;
        line, and the re-render it triggers logs another &quot;page viewed&quot; line.
      </p>
      <p>
        Why: the component writes to the log while React is still calculating. A render is a
        rehearsal, and React may run it more than once or throw it away; any change made
        during the rehearsal happens anyway. That is why reading the recipe sends a bill: the
        list holds events that no click created. The fix is to move the write into the event
        handler (or into an effect when it must follow a commit), so it runs once per real
        action instead of once per render.
      </p>

      <h3>Bad: random values in render</h3>
      <p>
        Select the Bad &quot;random values in render&quot; variant and note the ticket
        number. Type one character into the name field: the ticket number changes, although
        nothing about the ticket changed. Type again and it changes again. The Timeline shows
        a render per keystroke, and each render returned a different ticket. With StrictMode
        on, the two renders of one keystroke can even disagree with each other before the
        second one commits.
      </p>
      <p>
        Why: <code>Math.random()</code> is not an input to the component. The render&apos;s
        output now depends on something other than props and state, so the same inputs no
        longer give the same output, and React cannot reuse or replay the render reliably.
        The fix is to make the number once: a <code>useState</code> initializer (as the Good
        variant does) or a value created in an event handler when the ticket is opened, and
        then read it from state.
      </p>
    </div>
  );
}

export const b10Lesson: Lesson = {
  id: 'b10',
  track: 'beginner',
  lab: 'clock',
  title: 'Render and commit',
  plainGoal:
    'See render calculate the page and commit write it, and watch what goes wrong when a render does real work: a growing sent list and a ticket number that changes on every keystroke.',
  variants: b10Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline: the render and commit lines, and the dev-only re-run marker',
      steps: [
        'Open the Timeline tab and press Reset. Read the first lines from the top: render TicketDesk, then commit (mount). The render calculates, the commit writes.',
        'Click Send. The new lines read a setState line naming the component, the hook and the old -> new value, then render TicketDesk, then commit (update), in that order: the click asked for a change, React rendered it, then committed it.',
        'Type a name. A render and a commit appear for the keystroke, but the Good variant writes no sent line. With StrictMode on, a second render line is marked (dev-only re-run): React is checking the render.',
      ],
    },
    {
      tool: 'StrictMode on and off',
      steps: [
        'Select the Bad "a side effect in render" variant and set StrictMode off, then Reset and type one letter. Count the render lines and the "page viewed" lines.',
        'Turn StrictMode on, Reset and type the same letter. There are more render lines, and the extra ones are marked (dev-only re-run); the log grows by one more line for the same keystroke.',
        'That extra run is the development check finding the impurity. In production the extra run is gone, but the bug is not: the render still writes on every real render, so the list still holds more events than clicks.',
      ],
    },
    {
      tool: 'React DevTools > Components: "Highlight updates when components render"',
      steps: [
        'Open React DevTools > Components, open its settings and turn on "Highlight updates when components render".',
        'Type in the name field and watch the ticket desk flash: a flash means the component rendered, not that the page changed.',
        'In the Bad random variant the ticket text changes with every flash, which is the sign that the render itself made a new value instead of calculating the same one.',
      ],
    },
  ],
  versions: {
    same: 'Render and commit work the same way in React 18 and 19: a render is a calculation and a commit applies it; StrictMode double-invokes a component\'s render in development in both versions, so an impure render shows up in development only, and production builds are unaffected.',
    newIn19: false,
    source: [
      'https://react.dev/reference/react/StrictMode',
      'https://react.dev/learn/keeping-components-pure',
    ],
  },
  review: [
    {
      snippet: `let views = 0;

function Article({ title }) {
  views += 1;
  return <p>{title} ({views} views)</p>;
}`,
      question:
        'The view counter goes up when you type in an unrelated search box. What is the bug?',
      choices: [
        'The render changes module-level state, so an unrelated render counts another view',
        'The counter needs a useEffect with an empty dependency array',
        'React renders a component only once, so the count must come from the server',
      ],
      answer: 0,
      why: 'The component writes during render, so every render (including an unrelated one) adds a view. React may render more often than the page visibly changes. Keep the render pure and record the view in an effect or an event handler when it should happen once.',
    },
    {
      snippet: `function SessionBadge() {
  const id = Math.random().toString(36).slice(2);
  return <span>{'Session ' + id}</span>;
}`,
      question:
        'The session id changes whenever the parent re-renders, and the server no longer recognises the session. What is the bug?',
      choices: [
        'The render makes a new random id, so every render has a different output',
        'Math.random is asynchronous and resolves after the render',
        'The id needs to be passed down as a key',
      ],
      answer: 0,
      why: 'Same props and state must give the same output. Math.random in the component body makes a new value on every render. Create the id once (a useState initializer, or before the component runs) and read it from state, so re-renders keep the same id.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain the render phase, the commit phase and why render must be a pure calculation. I understand components, props, JSX and useState.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a side effect in render, and a random value in render), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['pure-render'],
  pitfalls: ['renders-twice-in-dev', 'random-values-every-render'],
  // The section names order, hypothesis and prevent; they are filled in for the
  // Bad side-effect-in-render variant.
  troubleshooting: {
    order:
      'In the Bad "a side effect in render" variant, press Reset and read the Timeline: render TicketDesk, then commit (mount). A keystroke gives a setState line naming the component, the hook and the old -> new value, then render TicketDesk, then commit (update); with StrictMode on each render appears twice and the second is marked (dev-only re-run). The "page viewed" line is written during the render, before its commit, which is why the log outnumbers the sends.',
    hypothesis:
      'The suspect is the code in the component body, not the click handler. Comment out the push in the render (or move it into handleSend) and type again: if the list stops growing without a send, the render was the cause. Change one thing, then reproduce it again.',
    prevent:
      'Keep the render a pure calculation and put side effects in event handlers or effects. Leave StrictMode on in development so an impure render is called twice and shows up early, and add a test that types a name and asserts that no sent line was written.',
  },
};
