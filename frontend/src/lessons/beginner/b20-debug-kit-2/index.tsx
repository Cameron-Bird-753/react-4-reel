// Lesson b20: Debug kit 2 and beginner capstone (docs/architecture/
// lessons-m7-spec.md section b20 and section 0). The demos live beside this
// file; the lesson text follows docs/architecture/lesson-spec.md sections 2, 5,
// 6, 9, 10 and 11. The Good app keeps every rule of the beginner track; the Bad
// app seeds one bug per earlier lesson, and the What breaks section hides the
// answers behind a Bug hunt list of six <details> items.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b20Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A fire drill puts several small fires in one building on purpose. The
        point is not the fires: it is that one method, practised until it is
        boring, works on each of them. This lesson is the beginner track&apos;s
        fire drill.
      </p>
      <p>
        The Bad demo is one small shop with six seeded bugs. Each bug comes from
        an earlier lesson: a clock that never stops, a search that shows an old
        answer, notes that jump to another row, an add button the keyboard cannot
        reach, a cart count that lives in two places, and a total written into the
        page by hand. Nothing crashes. The app looks almost right, which is what
        makes it a good drill.
      </p>
      <p>
        The Good demo is the same shop with every rule back in place, without the
        discount button. Compare the two when a bug is hard to name: the
        difference between them is one rule at a time.
      </p>
      <p>
        The six answers are hidden in the Bug hunt list below. Try the symptom
        first, with the seven-step method from lesson b06, before you open the
        answer.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The capstone combines the patterns of the beginner track in one tree:
        an interval effect, an async search effect, a keyed list, semantic
        controls, one owner per piece of state, and DOM writes only through
        React. Each seeded bug breaks exactly one of those patterns, so the
        panels can name it: the Timeline shows effect runs and setState lines,
        the State &amp; leaks tab shows hooks and resources, and the DOM panel
        shows which nodes React added, changed or removed.
      </p>
      <p>
        <Term id="react-devtools">React DevTools</Term> adds two panels to the
        browser. Components shows the tree, each component&apos;s hooks and the
        &quot;rendered by&quot; chain, which answers who owns a value. The{' '}
        <Term id="profiler">Profiler</Term> records a session and lists every
        commit with the components that rendered in it, which answers what
        changed in one interaction. <Term id="highlight-updates">Highlight
        updates</Term> paints a component each time it re-renders, so a loop or
        an unexpected parent render is visible at a glance.
      </p>
      <p>
        Development mode adds two more checks. <Term id="strict-mode">StrictMode</Term>{' '}
        runs render twice and runs effect setup, cleanup and setup again, so a
        missing cleanup or an impure render shows up immediately. The{' '}
        <Term id="exhaustive-deps">exhaustive-deps rule</Term> reads every effect
        and points at a value it uses but does not list in its dependency array.
        Neither check replaces the panels: they point at the place to look.
      </p>
      <p>
        An <Term id="error-message">error message</Term> is data too. Its first
        line names the failure and the next lines are the call stack, newest
        first; the first frame that names your file is the line to change. A
        production build ships a <Term id="minified-error">minified error</Term>{' '}
        with a short code and a link to react.dev, where the full text lives, so a
        minified message is read by following the link rather than by guessing.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <p>
        Six bugs, one per earlier lesson. Each item starts with the symptom to
        look for, then the seven steps filled in for that bug, then the question
        you could hand to an AI agent. Open one at a time on the Bad
        &quot;six seeded bugs&quot; variant.
      </p>

      <details>
        <summary>1. The clock keeps ticking (b18)</summary>
        <p>
          <strong>Symptom.</strong> The clock keeps counting after Unmount (the
          Timeline goes on logging setState lines), and with StrictMode on they run twice as fast, because each
          setup left an interval behind. The State &amp; leaks tab lists an
          interval owned by an unmounted component.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: one tick per second, and no
          ticking once the demo is unmounted. Actual: setState lines for the second count keep
          arriving after Unmount and the leak list grows.
        </p>
        <p>
          <strong>2. Locate.</strong> The clock line is in the header; it changes
          without any input, which means a timer, not a click.
        </p>
        <p>
          <strong>3. Owner.</strong> Header owns the seconds state and the effect
          that starts the interval, so Header must own stopping it.
        </p>
        <p>
          <strong>4. Inspect.</strong> Select Header in React DevTools &gt;
          Components: its hooks show one seconds state, and the State &amp; leaks
          tab shows an interval that stays alive after the unmount line.
        </p>
        <p>
          <strong>5. Order.</strong> Timeline: effect run Header#1 starts the
          interval; the unmount line appears later with no cleanup line before
          it, and setState lines follow.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> The effect returns no cleanup.
          Return () =&gt; clearInterval(handle), then Unmount and Mount again:
          one tick per second and no leak.
        </p>
        <p>
          <strong>7. Prevent.</strong> Keep StrictMode on, and add a test that
          unmounts the app and asserts that no state update follows.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;My React clock keeps ticking
          after the component unmounts, and in development it ticks twice as
          fast. Here is the effect; what is missing?&quot;
        </p>
      </details>

      <details>
        <summary>2. The old search answer lands last (b19)</summary>
        <p>
          <strong>Symptom.</strong> Type <code>sho</code> then quickly{' '}
          <code>shoe</code>. The shoe results appear, then about half a second
          later the sho results replace them while the box still says{' '}
          <code>shoe</code>.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: the list matches the word in
          the box. Actual: the list shows the older query&apos;s results while
          the box and its label say <code>shoe</code>.
        </p>
        <p>
          <strong>2. Locate.</strong> The search results list; the query input is
          unchanged, so the data, not the input, is wrong.
        </p>
        <p>
          <strong>3. Owner.</strong> The search effect owns the request, and the
          results state owns the list; the component that starts the request owns
          ignoring its answer.
        </p>
        <p>
          <strong>4. Inspect.</strong> Timeline: the effect runs for{' '}
          <code>sho</code> and <code>shoe</code> each start a request; their
          answers add setState lines, and the later ones carry the older
          query&apos;s items. The Network panel (in a real app) shows the
          responses arriving out of order.
        </p>
        <p>
          <strong>5. Order.</strong> The effect for <code>sho</code> runs first,
          the effect for <code>shoe</code> second; the answers come back in the
          opposite order because the fake request for <code>sho</code> is slower.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> Nothing marks an answer as
          unwanted. Give each run an ignore flag raised in the cleanup, or abort
          the request, then repeat the two queries.
        </p>
        <p>
          <strong>7. Prevent.</strong> Keep loading and error states and a test
          with fixed delays that types two queries and asserts the latest results
          survive.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;My React search shows the
          results of the previous query when I type fast, even though the input
          shows the new text. The effect fetches on every query change; how do I
          make an older response harmless?&quot;
        </p>
      </details>

      <details>
        <summary>3. The note jumps to another row (b15)</summary>
        <p>
          <strong>Symptom.</strong> Type a note in the Tea Tin row, then press
          &quot;Sort by price&quot;. The note now sits in the Dawn Watch row,
          because the input stayed at its old position.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: the note travels with its
          product. Actual: the note stays at the row position and changes owner.
        </p>
        <p>
          <strong>2. Locate.</strong> The product list; only the order changed,
          so the rows, not the data, are being matched wrongly.
        </p>
        <p>
          <strong>3. Owner.</strong> The list owns the row identity through each
          row&apos;s key; the note input owns its own text.
        </p>
        <p>
          <strong>4. Inspect.</strong> React DevTools &gt; Components shows the
          key on each row as its position number. The DOM panel shows the list
          items changed their text but not their order of nodes.
        </p>
        <p>
          <strong>5. Order.</strong> Sorting changes the data order; React
          matches rows by key, and every key is a position, so row 1 keeps its
          DOM input and takes the next product&apos;s name.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> The key is the index. Change it to
          key=&#123;product.id&#125; and repeat the sort: the note stays with Tea
          Tin.
        </p>
        <p>
          <strong>7. Prevent.</strong> Keep a test that types in one row, sorts,
          and asserts the text is on the same product; the hooks lint rule does
          not catch this one.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;In my React list, text typed
          into one row&apos;s input moves to another row after I sort the list.
          The rows are built with map; what should the key be?&quot;
        </p>
      </details>

      <details>
        <summary>4. Tab skips the add button (b14)</summary>
        <p>
          <strong>Symptom.</strong> A mouse click on &quot;Add Dawn Watch to
          cart&quot; adds an item, but Tab never stops on it and Enter or Space
          does nothing. The accessibility tree shows no button role.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: every action can be reached and
          fired from the keyboard. Actual: the add control is invisible to Tab.
        </p>
        <p>
          <strong>2. Locate.</strong> The add control under each product; it
          looks clickable because of its border and cursor.
        </p>
        <p>
          <strong>3. Owner.</strong> The product row renders the control, so the
          row owns its element choice.
        </p>
        <p>
          <strong>4. Inspect.</strong> Elements shows a plain <code>div</code>{' '}
          with no role or tabindex (React listens for clicks at the root, so no
          onclick attribute appears); the Accessibility pane shows nothing
          focusable.
        </p>
        <p>
          <strong>5. Order.</strong> Tab order: the sort button, then the note
          inputs, then the search box; the div is skipped entirely.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> A real <code>button</code> supplies
          focus, role and keyboard activation. Change the element to{' '}
          <code>&lt;button type=&quot;button&quot;&gt;</code> and Tab to it, then
          press Enter.
        </p>
        <p>
          <strong>7. Prevent.</strong> Use semantic elements first and test with
          Tab. The jsx-a11y lint rules help in a project that installs them; they
          are not part of this repo.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;My React clickable div works
          with a mouse but not with Tab or Enter. Why, and what element should it
          be?&quot;
        </p>
      </details>

      <details>
        <summary>5. The two cart counts disagree (b09)</summary>
        <p>
          <strong>Symptom.</strong> Click an add control twice: the Cart panel
          says 2 items while the header still says 0 items. The header has its
          own value that never receives the change.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: both displays show the same
          count. Actual: the panel counts and the header does not.
        </p>
        <p>
          <strong>2. Locate.</strong> Both displays are on screen; only one of
          them changes after a click.
        </p>
        <p>
          <strong>3. Owner.</strong> Walk up from each display: the panel reads
          the app&apos;s cart state, the header reads a second state declared in
          Header. Two owners, one fact.
        </p>
        <p>
          <strong>4. Inspect.</strong> React DevTools &gt; Components: select
          Header, its hooks show a count of 0; select the app, its hooks show the
          count that the adds update. The &quot;rendered by&quot; chain shows
          they are separate components.
        </p>
        <p>
          <strong>5. Order.</strong> A click calls the app&apos;s setter, which
          renders the app and the panel. Header never read that value, so its
          copy stays 0.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> The header copied the value into
          its own state. Remove the header&apos;s state and pass the one count
          down as a prop; both displays then update in the same render.
        </p>
        <p>
          <strong>7. Prevent.</strong> Keep one owner per fact and test that two
          displays show the same value after an action.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;Two places in my React app show
          the same cart count, but after adding an item only one of them
          updates. How do I find out which component really owns the value?&quot;
        </p>
      </details>

      <details>
        <summary>6. The discount disappears (b11)</summary>
        <p>
          <strong>Symptom.</strong> Add an item, so the total says 4.00, then
          press &quot;Apply discount&quot;: the total says 0.00. Press an add control: the total jumps back to React&apos;s
          own value and the discount is gone.
        </p>
        <p>
          <strong>1. Describe.</strong> Expected: a discount that sticks until it
          is removed. Actual: the next add overwrites it.
        </p>
        <p>
          <strong>2. Locate.</strong> The total line in the cart section; the
          text changes by itself after an unrelated action.
        </p>
        <p>
          <strong>3. Owner.</strong> React owns the total&apos;s text because it
          renders it from cart state; the discount handler writes the same node
          behind React&apos;s back, so there are two writers.
        </p>
        <p>
          <strong>4. Inspect.</strong> Elements: after Apply discount the text
          node says 0.00; React DevTools shows the cart state and the rendered
          value did not change, so React&apos;s last output still says the old
          total.
        </p>
        <p>
          <strong>5. Order.</strong> Apply discount writes the DOM directly; the
          next add changes state, React re-renders the total from its own data,
          and the hand-written text disappears.
        </p>
        <p>
          <strong>6. One hypothesis.</strong> The discount belongs in React
          state. Keep it as state and render the total from it; the DOM then has
          one writer.
        </p>
        <p>
          <strong>7. Prevent.</strong> Never write text, classes or attributes
          into React-rendered nodes by hand; keep the value in state and render
          it.
        </p>
        <p>
          <strong>Ask an AI agent.</strong> &quot;I set textContent on an element
          that React also renders, and my text disappears on the next render.
          Why does React overwrite it, and how should a discount be stored?&quot;
        </p>
      </details>
    </div>
  );
}

export const b20Lesson: Lesson = {
  id: 'b20',
  track: 'beginner',
  lab: 'shop',
  title: 'Debug kit 2 and beginner capstone',
  plainGoal:
    'Hunt six bugs in one mini shop with React DevTools, the Timeline, StrictMode and the hooks lint rule, then check the same app with every rule back in place.',
  variants: b20Variants,
  controls: ['mount', 'strict', 'slowNetwork', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'React DevTools > Components (hooks and "rendered by")',
      steps: [
        'Open React DevTools and select the Components tab, then pick a component in the tree.',
        'Read the Hooks panel: it lists each state and ref in call order, with the current value, so two counts or two copies of a value are visible side by side.',
        'Read the "rendered by" list: it names the components that created this one, up to the root, so you can walk up and find which of them holds the value in its hooks.',
      ],
    },
    {
      tool: 'Highlight updates',
      steps: [
        'In React DevTools open the Components tab settings and tick "Highlight updates when components render".',
        'Interact with the app and watch the boxes around components: a box means that component re-rendered, and the whole-tile flash means a parent re-rendered every child.',
        'Compare the Good and Bad apps: in both, a search keystroke re-renders the whole app component, because it owns the query. A tick of the Bad clock re-renders only Header, which owns the seconds; the Good app keeps them in the shop component, so each tick re-renders the whole shop.',
      ],
    },
    {
      tool: 'Profiler (record, commit list)',
      steps: [
        'Open the Profiler tab, press Record, do one interaction, then press Stop.',
        'Read the commit list on the right: each commit is one render pass, and clicking it shows which components rendered and how long they took.',
        'Use the ranking view for the slowest components; for this lesson the point is the shape, not the milliseconds: a commit should contain the components that changed, not all six bugs at once.',
      ],
    },
    {
      tool: 'StrictMode on and off',
      steps: [
        'With StrictMode on, press Reset and read the Timeline: two render lines and effect setup, cleanup, setup again.',
        'Toggle StrictMode off and Reset: the duplicate render and the extra setup disappear, while a real loop or a missing cleanup still shows up in the Timeline.',
        'If a bug disappears when StrictMode is off, the extra check exposed a real impurity or a missing cleanup; do not use the toggle as a fix.',
      ],
    },
    {
      tool: 'The hooks lint rule (exhaustive-deps)',
      steps: [
        'Run the lint command the project uses; the rule reports an effect that reads a value missing from its dependency array, with the file and line.',
        'Read the suggestion, then decide whether the value belongs in the array or should be created inside the effect.',
        'The Bad demo files switch the rule off for themselves so they can teach the bug; the rule is on for the Good app and for your own code.',
      ],
    },
    {
      tool: 'Reading a React error message and its link',
      steps: [
        'Read the first line of the message: it names the failure and the value it happened on, not necessarily the line that is wrong.',
        'Read the stack from the top and stop at the first frame that names your file; that is the line to inspect.',
        'A production build shows a short minified code with a react.dev link: open the link for the full explanation instead of guessing from the code.',
      ],
    },
  ],
  versions: {
    same: 'The debugging tools work the same in React 18 and 19: React DevTools, the browser DevTools, StrictMode, and the hooks lint rule all read the same render and effect model. React 19 changed error reporting for applications: createRoot accepts onCaughtError and onUncaughtError callbacks, so an app can report an error caught by an error boundary and one that no boundary caught. The error text, the stack and the link to a fuller explanation are unchanged in shape.',
    source: 'https://react.dev/blog/2024/12/05/react-19',
  },
  review: [
    {
      snippet: `useEffect(() => {
  setInterval(() => setSeconds((value) => value + 1), 1000);
}, []);`,
      question: 'The clock keeps ticking after the demo is unmounted. What is missing?',
      choices: [
        'A cleanup that calls clearInterval(handle)',
        'A dependency array on the effect',
        'A key on the clock component',
      ],
      answer: 0,
      why: 'The effect starts an interval and returns nothing, so unmount never stops it. The dependency array is already there and a key would only reset the clock, not stop the old timer.',
    },
    {
      snippet: `function Total() {
  const [count, setCount] = useState(1);

  function applyDiscount() {
    const total = document.getElementById('total');
    if (total !== null) {
      total.textContent = 'Total: 0.00';
    }
  }

  return (
    <div>
      <p id="total">{\`Total: \${(count * 4).toFixed(2)}\`}</p>
      <button type="button" onClick={applyDiscount}>Apply discount</button>
      <button type="button" onClick={() => setCount((value) => value + 1)}>Add</button>
    </div>
  );
}`,
      question:
        'The discount shows 0.00, then disappears as soon as "Add" is pressed. Why?',
      choices: [
        'React renders the total again from its own state and writes its text over the hand-written one',
        'textContent is read-only, so the discount was never written',
        'A function component cannot have an id in its JSX',
      ],
      answer: 0,
      why: 'The DOM node has two writers: the event handler writes the text directly, and React writes the same text node from the rendered count. The next render with a new total restores React\'s value. The discount belongs in state, rendered by the same component.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain how to debug a small React app with React DevTools (Components, hooks, "rendered by", Highlight updates), the Profiler, StrictMode and the hooks lint rule, and how to read a React error message and its link.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership', 'async-order', 'identity', 'semantic-dom', 'effects-sync'],
  pitfalls: ['objects-not-valid-child', 'too-many-re-renders', 'zero-on-screen'],
  // All seven steps, worked once for the seeded search race: the one bug the
  // "ask an AI agent" box below is built from.
  troubleshooting: {
    describe:
      'Worked example, the seeded search race: expected the list to match the word in the search box. Actual: after typing "sho" then "shoe", the shoe results appear and the slower sho answer replaces them about half a second later, while the box still says "shoe".',
    locate:
      'The search results list under the search input. The input and its label say "shoe", so the list, not the input, holds the wrong data.',
    owner:
      'The search effect starts the request, and the results state owns the list. The component that starts a request owns deciding which answer may still write, so the effect must mark its own answer as wanted or unwanted.',
    inspect:
      'React DevTools > Components: the app holds a results state and a status state; after the two queries the results hook holds the sho items. In the Timeline, the effect runs for "sho" and "shoe" each start a request and their answers add setState lines, the last ones with the older query\'s data.',
    order:
      'The effect for "sho" runs first and its answer waits the slider time plus 600 ms; the effect for "shoe" runs next and its answer waits the slider time plus only 100 ms. The newer answer therefore lands first, and the older one lands second and writes last.',
    hypothesis:
      'Nothing checks which run an answer belongs to. Give each run an ignore flag that the cleanup raises, or abort the request in the cleanup. Repeat the same two queries: the list ends on the shoe items.',
    prevent:
      'Keep loading and error states, and add a test with fixed delays that types two queries in order and asserts the latest results survive. Keep the lint rule on, and read the order of answers in the Timeline before changing the search code.',
  },
};
