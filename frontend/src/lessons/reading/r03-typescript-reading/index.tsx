// Lesson r03: TypeScript for React readers (docs/architecture/curriculum.md,
// Reading & Reviewing track; docs/architecture/lessons-m8-spec.md section r03).
// The demos live beside this file; the lesson text follows docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11. Types are read as labels the
// checker checks before the code runs, and the lesson shows the places where
// those labels stop being checked at runtime.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r03Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A parcel has a label: what is inside, how heavy it is, where it goes. The label
        helps everyone who handles it, but it is not the parcel. If the label says
        &quot;fragile&quot; and the box holds a brick, the label was wrong and no one
        checked.
      </p>
      <p>
        TypeScript is a label checker. It reads the labels you write on values - this prop
        is text, this status is one of four words, this list holds orders - and refuses code
        where the labels do not fit. It does that before the code runs and then throws the
        labels away; the app at runtime is plain JavaScript.
      </p>
      <p>
        That is why a label can lie. A blank label is <code>any</code>: it fits anywhere and
        says nothing. Writing a label you wish were true is an <code>as</code> assertion. A
        promise that a value is not missing is the <code>!</code> mark. The Good demo keeps
        honest labels and handles the order without a customer; the Bad demo makes those
        three promises and the panel crashes.
      </p>
      <p>
        Reading TypeScript code means reading the labels first, then asking where the labels
        could be wrong: at the door where data from outside enters the app.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A TypeScript file reads like a JavaScript one, plus labels the checker reads first.
        Annotations are erased at runtime, so a type is a promise about the data, not a
        check of it. A <Term id="union-type">union type</Term> such as{' '}
        <code>type Status = &apos;idle&apos; | &apos;loading&apos; | &apos;error&apos; | &apos;done&apos;</code>{' '}
        lists every value a variable may hold, and the checker rejects a fifth. Typed props
        say what a component is handed. A <Term id="generic">generic</Term> such as{' '}
        <code>List&lt;T&gt;</code> is written once for any item type: the call fills{' '}
        <code>T</code> in. An <Term id="event-type">event type</Term> such as{' '}
        <code>ChangeEvent&lt;HTMLInputElement&gt;</code> names the event object a handler
        receives, so <code>event.target.value</code> is a string.
      </p>
      <p>
        Then read where the labels stop being checked. <code>any</code> switches checking
        off for a value. A <Term id="type-assertion">type assertion</Term> such as{' '}
        <code>data as Order</code> tells the checker to treat a value as a type it has not
        proved. A <Term id="non-null-assertion">non-null assertion</Term> such as{' '}
        <code>order.customer!</code> removes the &quot;may be missing&quot; check. Each is a
        promise, and at runtime the value is whatever arrived; that is how a type check can
        be green while the screen crashes. Most such promises are made at a data border,
        where <code>JSON.parse</code> or a response is still untyped; a{' '}
        <Term id="type-guard">type guard</Term> checks the shape there instead of promising
        it.
      </p>
      <h3>Checklist: questions to ask before trusting a type</h3>
      <ul>
        <li>
          Does this value come from code the checker can see, or from JSON, a response or
          another border where the type is only a promise?
        </li>
        <li>
          Is there an <code>as</code>, a <code>!</code> or an <code>any</code> between the
          data and this use? Each one is a place the checker was told to stop asking.
        </li>
        <li>
          Does a union limit the possible values, or can several booleans disagree (loading
          and error at once)?
        </li>
        <li>
          Is the event type the real event, so <code>event.target.value</code> is typed as
          the string an input gives?
        </li>
        <li>
          Would a type guard at the border prove the shape, instead of an assertion
          claiming it?
        </li>
      </ul>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: types that lie</h3>
      <p>
        Select the Bad variant and the panel throws while rendering. Its own error boundary
        catches the error and shows{' '}
        <code>Cannot read properties of undefined (reading &apos;toUpperCase&apos;)</code>;
        the page and the explanation of the three promises stay up.
      </p>
      <p>
        Why: the order data has no customer. <code>ORDER.customer!</code> removes the
        &quot;may be missing&quot; check, so <code>toUpperCase</code> is called on{' '}
        <code>undefined</code>; this is the one promise the type check requires. The{' '}
        <code>RAW_ORDER as Order</code> assertion is not needed: because{' '}
        <code>customer</code> is optional in <code>Order</code>, a plain{' '}
        <code>const ORDER: Order = RAW_ORDER</code> annotation accepts the same data. The
        quantity formatter&apos;s <code>any</code> parameter is not needed either: a{' '}
        <code>number</code> parameter compiles. The <code>as</code> and the{' '}
        <code>any</code> hide the missing check instead of adding one, while the{' '}
        <code>!</code> overrules the check that would have caught it; the type check stays
        green and the panel crashes.
      </p>
      <p>
        The Good variant keeps the optional customer visible: it shows{' '}
        <code>No customer name yet</code> until the typed input handler supplies a name.
        Remove the <code>!</code> and the checker reports that the customer may be{' '}
        <code>undefined</code>. A type guard at the border checks what arrived, but a
        missing customer is allowed by the type, so the guard alone does not stop this
        crash: the panel must also drop the <code>!</code> and show the message.
      </p>
    </div>
  );
}

export const r03Lesson: Lesson = {
  id: 'r03',
  track: 'reading',
  lab: 'shop',
  title: 'TypeScript for React readers',
  plainGoal:
    'Read the types in a React component - unions, props, generics and event types - then spot the places where an any, an as or a ! stops the checker and lets wrong data reach the screen.',
  variants: r03Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Hover the types in the editor',
      steps: [
        'Hover a prop, a state value or a function parameter: the editor shows the type the checker inferred, which may be wider than the type written on the line.',
        'Hover the value at its call site and compare: a prop typed Order and a value whose hover says any or unknown means the promise is made somewhere else.',
        'Follow the type to its declaration (Go to definition) and read the union or the generic there; the declaration is the contract the call must match.',
      ],
    },
    {
      tool: 'The type check (npm run typecheck, or tsc --noEmit)',
      steps: [
        'Run the project type check: npm run typecheck where the project defines that script; this app runs tsc --noEmit as part of npm test.',
        'Read every error at the line it names and fix the value, not the annotation: an error at a call is the checker showing that the promise on the declaration is not met.',
        'Then remove an assertion and run the check again: if new errors appear, the assertion was hiding a real gap; if none appear, the assertion was unnecessary.',
      ],
    },
    {
      tool: 'Search the code for as, ! and any',
      steps: [
        'Search for " as " and read every type assertion as a place where the checker was overruled.',
        'Search for "!" used as a postfix on a value and check what proves the value is not missing; a non-null assertion is a promise, not a check.',
        'Search for ": any" and "any>" and read what enters the function: an any parameter or return type turns the checker off for everything that flows through it.',
      ],
    },
  ],
  versions: {
    same: 'The TypeScript ideas are the same in React 18 and 19: annotations are erased at runtime, props are checked at compile time, ChangeEvent<HTMLInputElement> types an input event, and any, as and ! switch checking off in both versions. The React 19 type change a reader will meet is on function components: ref is a regular prop there, so it is typed like any other prop (lesson a10).',
    source: ['https://react.dev/learn/typescript', 'https://react.dev/blog/2024/12/05/react-19'],
  },
  review: [
    {
      snippet: `type Order = { id: string; customer?: string };
const order = data as Order;
const name = order.customer!.toUpperCase();`,
      question:
        'The type check is green and the component crashes on the last line. Which part of the code let it through?',
      choices: [
        'The ! removes the check for the missing customer, and the as Order assertion accepts data that was never checked',
        'The Order type is wrong, because a customer should always be a string',
        'toUpperCase is not available on strings, so the checker should have caught it',
      ],
      answer: 0,
      why: 'An assertion and a non-null assertion are promises, not checks. The data was never proved to be an Order, and the customer may be missing; the runtime value is undefined, so toUpperCase throws. A type guard at the data border would check the shape and let the optional customer be handled.',
    },
    {
      snippet: `const [isLoading, setIsLoading] = useState(false);
const [hasError, setHasError] = useState(false);
const [isDone, setIsDone] = useState(false);`,
      question:
        'A reader sees the spinner and the error message at the same time. Which type change would make that impossible?',
      choices: [
        "One status union, type Status = 'idle' | 'loading' | 'error' | 'done', so exactly one state can be current",
        'Change the three useState calls to one object in useRef',
        'Add a fourth boolean, isIdle, and check all four in the render',
      ],
      answer: 0,
      why: 'Three booleans can be true together, so the impossible combination is reachable. A union names the four states as one value: setting loading replaces done, and the render can switch on one status instead of combining flags.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain TypeScript for React readers: unions, typed props, generics, event types, and where the checker stops (any, as, !). I understand function components, props, state and plain TypeScript annotations.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['data-flow'],
  pitfalls: [
    'ts-happy-app-crashes',
    'event-handler-type-errors',
    'impossible-state-reachable',
  ],
  // Only the two steps the lesson section names: inspect the runtime value,
  // then prevent the bug with a type guard at the data border.
  troubleshooting: {
    inspect:
      'The Bad panel shows the error boundary message "Cannot read properties of undefined (reading \'toUpperCase\')". In the Console the same message is followed by a stack; its top frame points at the line with ORDER.customer!.toUpperCase(). The type check is green, so check the runtime value: in your own project, log typeof ORDER.customer just before that line. It prints "undefined", although the ! told the checker the value was a string.',
    prevent:
      'Add a type guard at the border where the data enters the app: function isOrder(value: unknown): value is Order checks every field and checks that customer is a string when it is present. Parse or receive the data once, run the guard, and only then pass the order to the panel. The guard accepts the Bad order, because the customer is optional; the panel must then handle the missing customer the way the Good variant does, by removing the ! and showing the message. The as and the any parameter are not needed once the shape is checked.',
  },
};
