// Lesson b05: the DOM (docs/architecture/lessons-m6-spec.md section b05 and
// section 0). The demos live beside this file; the lesson text follows
// docs/architecture/lesson-spec.md sections 2, 5 and 6. The counter is plain
// DOM code inside a React-owned container, and the Bad variant shows two
// separate copies of one number drifting apart.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b05Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A scoreboard has two displays: a small badge and a big number. If two people
        update the displays separately, one display can show the new score while the other
        still shows the old one. Both look official, and nobody can tell which one is
        right.
      </p>
      <p>
        A page is a tree of boxes, and each box is called a{' '}
        <Term id="node">node</Term>. The demo writes the scoreboard&apos;s boxes by hand
        with plain browser calls: it creates a paragraph, an output and three buttons. A
        parent box is the badge and number area, and the buttons sit inside it.
      </p>
      <p>
        The Good version keeps one number. One little function, paint(), writes that
        number into both displays every time a button changes it, so they always agree.
        The Bad version keeps two numbers. The &quot;+1&quot; button writes both, but
        &quot;-1&quot; writes only the big number, and Reset writes only the badge. Click
        &quot;+1&quot;, &quot;+1&quot;, &quot;-1&quot; and the badge says 2 while the big
        number says 1.
      </p>
      <p>
        Under the scoreboard there is a short list of three buttons. One listener on the
        whole list hears every click, because a click on a child travels up to its parent.
        The log line shows which button was clicked and which box was listening.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The browser turns HTML into a <Term id="dom">DOM</Term>: a tree of{' '}
        <Term id="node">nodes</Term>, where each <Term id="element">element</Term> is one
        item such as a button or a paragraph. The demo keeps the tree in its own hands.
        Its effect receives an empty container through a ref, calls
        document.createElement for every node, sets textContent, adds listeners with{' '}
        <Term id="event-listener">addEventListener</Term>, and appends the finished branch
        under that container. React owns only that empty container; the inner nodes are
        plain DOM.
      </p>
      <p>
        A click is an event that travels down and back up the tree. The listener is on the
        list, not on the buttons, so the browser first calls the button&apos;s own
        listeners and then the list&apos;s listener. This is{' '}
        <Term id="bubbling">bubbling</Term>: during it, event.target is the button the
        user really clicked, while event.currentTarget is the list that owns the listener.
        Handling many children with one parent listener is{' '}
        <Term id="event-delegation">event delegation</Term>: the demo&apos;s log reads both
        names from the event so the learner can see them differ.
      </p>
      <p>
        Buttons are reachable with Tab and show a focus ring, because they are natively{' '}
        <Term id="focus">focusable</Term>. The effect returns a cleanup that removes the
        list&apos;s listener and replaces the container&apos;s children, so a StrictMode
        re-run or an unmount leaves neither stale nodes nor a stale listener behind
        (lesson b18&apos;s pattern).
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: two places drift apart</h3>
      <p>
        Select the Bad variant and click &quot;+1&quot; twice, then &quot;-1&quot; once.
        The badge reads &quot;Count: 2&quot; while the big number reads
        &quot;1&quot;. Reset then puts the badge back to 0 and leaves the big number
        where it was, so the two displays keep disagreeing.
      </p>
      <p>
        Why: the effect keeps two variables, badgeCount and bigCount, and two paint
        functions. &quot;+1&quot; changes both and paints both; &quot;-1&quot; changes and
        paints only bigCount; Reset changes and paints only badgeCount. Nothing makes the
        last action write both displays, so each display shows the result of a different
        sequence of clicks. The DOM panel shows only the big number&apos;s node changing on
        &quot;-1&quot;, which is the visible clue.
      </p>
      <p>
        The Good variant has one variable count and one paint() that writes the badge and
        the big number from it. Every button changes count and calls paint(), so the two
        displays cannot disagree. This is the same ownership idea as lesson b09: one
        source of truth for one value.
      </p>
    </div>
  );
}

export const b05Lesson: Lesson = {
  id: 'b05',
  track: 'beginner',
  lab: 'clock',
  title: 'The DOM: nodes, events and two displays',
  plainGoal:
    'Build a counter with plain DOM calls, keep both displays in sync, and watch one click bubble to a list listener.',
  variants: b05Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Elements',
      steps: [
        'Open the browser DevTools and select the Elements panel. Use the inspector arrow to click the badge "Count: 0" in the demo, then click the big number; the panel shows each <p> and <output> and its text.',
        'With the badge selected, click "+1" in the demo. The Elements panel flashes the badge node and shows its text change to "Count: 1".',
        'Select the Bad variant, click "+1", "+1" and "-1", and watch the flash: on "-1" only the big number changes, never the badge.',
      ],
    },
    {
      tool: 'Elements: Break on > subtree modifications',
      steps: [
        'Right-click the demo container (the div that holds the scoreboard) in the Elements panel and choose "Break on" then "subtree modifications".',
        'Click "-1" in the Bad demo: the debugger pauses because the big number node changed. Read the Call Stack to see the button handler and paintBig.',
        'Click "+1": the same breakpoint pauses for the badge and for the big number. Setting textContent removes the old text node and adds a new one, so expect two pauses for each display (two in total on "-1", four on "+1"). A display that stays out of those pauses is a display whose code path did not run.',
      ],
    },
    {
      tool: 'Console: $0',
      steps: [
        'Select the badge node in the Elements panel and type $0.textContent in the Console; $0 is the node you have selected.',
        'Read the big number with a query: document.querySelector("output").textContent, or select it too and repeat $0.textContent.',
        'Compare the two strings after the "+1, +1, -1" sequence: "Count: 2" and "1" come from two different variables, which is the drift.',
      ],
    },
  ],
  versions: {
    same: 'The DOM, createElement, addEventListener and bubbling are browser APIs, and the demo calls them directly, so they behave the same whether React 18 or 19 renders the surrounding page: React only renders the empty container and a ref points at it. The cleanup follows lesson b18.',
    source: 'https://react.dev/learn/manipulating-the-dom-with-refs',
  },
  review: [
    {
      snippet: `let count = 0;
function add() {
  count += 1;
  badge.textContent = \`Count: \${count}\`;
}
function remove() {
  count -= 1;
  big.textContent = \`\${count}\`;
}`,
      question:
        'One variable count is shared, yet the two displays still disagree. After "+1, +1, -1", what do they show?',
      choices: [
        'Badge 1 and big number 1',
        'Badge 2 and big number 1',
        'Badge 2 and big number 2',
      ],
      answer: 1,
      why: 'Sharing the variable is not enough: add() paints only the badge and remove() paints only the big number. The badge keeps the value from the last add (2), the big number shows the final count (1), and no call paints both.',
    },
    {
      snippet: `let badgeCount = 0;
let bigCount = 0;
plus.addEventListener('click', () => {
  badgeCount += 1;
  bigCount += 1;
  paintBadge();
  paintBig();
});
minus.addEventListener('click', () => {
  bigCount -= 1;
  paintBig();
});`,
      question: 'What is the smallest fix that stops the two displays from drifting?',
      choices: [
        'Keep one count and have every button call one paint() that writes both displays',
        'Add a second listener to the minus button so the badge hears the click',
        'Reset both variables at the start of every click handler',
      ],
      answer: 0,
      why: 'The bug is two copies with two write paths. One variable plus one paint() gives every change a single path to both displays; extra listeners or resets still leave two copies that a later change can split.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain the DOM: nodes, elements, createElement, event listeners, bubbling and event delegation. I understand variables, functions, objects and the idea that a page is a tree of elements.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership'],
  pitfalls: ['two-displays-disagree'],
  troubleshooting: {
    describe:
      'Expected: the badge "Count: N" and the big number always show the same N. Actual: on the Bad variant, after "+1, +1, -1", the badge says "Count: 2" while the big number says "1".',
    locate:
      'Both displays are nodes inside the demo container that the effect built: a <p class="counter-badge"> and an <output aria-label="Big number">. Their textContent values are written by paintBadge() and paintBig().',
    order:
      'The click order is +1, +1, -1. The two +1 clicks write and paint both copies; the -1 click writes and paints only bigCount. The badge therefore still shows the value from the second +1 while the big number shows the final value, and no later action repaints both.',
  },
};
