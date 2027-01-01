// Lesson a05: useTransition and useDeferredValue (docs/architecture/
// lessons-m15-spec.md section 0 and section a05, docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11, docs/architecture/
// curriculum.md "State is a snapshot" and the concurrency line of the
// advanced track). The demos live beside this file. The Good filter keeps the
// input urgent and defers the heavy chart; the first Bad filter renders the
// chart on every keystroke; the second Bad filter puts the input's own state
// in a transition and so makes the typing itself wait.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a05Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Imagine a librarian who keeps a wall of charts up to date from a search
        box on the desk. Each letter you type should show in the box at once.
        Rebuilding the wall of charts takes a while, and it is not needed for
        the letter you are typing right now. If the librarian insists on
        finishing the whole wall before writing your letter, your typing feels
        slow and letters appear in bursts. If the librarian writes the letter
        immediately and rebuilds the wall a moment behind it, typing feels
        normal even though the wall is briefly out of date.
      </p>
      <p>
        React has two tools for that second behaviour. One is a small marker on
        a piece of work that says &quot;this can wait&quot;; React then finishes
        the typing first and does the marked work in the background. The other
        is a copy of a value, such as the search text, that React is allowed to
        show a little late while the expensive part catches up. The demo dims
        the chart and says &quot;updating...&quot; while the copy is behind; it
        is showing you the old answer on purpose, so the typing does not wait.
      </p>
      <p>
        Both tools come with a signal: a small true/false flag or a comparison
        that tells the screen to show &quot;updating...&quot; or a pending line,
        so the learner is never left guessing whether the old chart is final.
        The Good demo keeps the typing on the fast path and the chart on the
        slow path, and its delay meter stays close to zero. The first Bad demo
        leaves everything on the fast path, so the chart blocks the letters. The
        second Bad demo marks the typing itself as work that can wait, which is
        exactly backwards: press keys almost at once and letters disappear.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="transition">transition</Term> is an update marked as
        non-urgent with <code>startTransition</code> or the{' '}
        <code>startTransition</code> from <code>useTransition</code>. React
        renders it in the background while urgent updates, such as a keystroke
        in a controlled input, can commit first. A background render may be
        interrupted by new input, restarted, or thrown away before it commits,
        so a transition render must be pure and must not own work that has to
        happen exactly once. The <Term id="is-pending">isPending</Term> boolean
        returned by <code>useTransition</code> is true from the moment its
        transition starts until the result commits; the Good demo shows it as
        &quot;Switching tab...&quot; and keeps the previous chart on screen.
      </p>
      <p>
        A <Term id="deferred-value">deferred value</Term> is the other shape of
        the same idea. <code>useDeferredValue(input)</code> returns the previous
        value during an urgent update, then re-renders in the background with
        the new one. The comparison <code>input !== deferredInput</code> is what
        drives the dimmed list and the &quot;updating...&quot; note. The
        expensive calculation has to be cheap when the deferred value has not
        changed: here it sits in a <code>useMemo</code> keyed by the deferred
        filter and the committed tab, so the urgent render reuses the last
        result and the background render pays the cost. Without that memo (or a
        memoised child component) the urgent render would still run the
        calculation for the old value, which is a common reason a deferred value
        does not help.
      </p>
      <p>
        Both tools opt work into <Term id="concurrent-rendering">concurrent
        rendering</Term>: React prepares several versions of the UI, keeps the
        committed one on screen while a background render is in progress, and
        can abandon that render when something more urgent arrives. Concurrent
        rendering is not a timer and does not make slow code fast; it only lets
        urgent work go first and lets React interrupt work it no longer needs.
        That is why the input&apos;s own state must stay urgent: putting
        <code>setText(event.target.value)</code> inside a transition tells React
        that showing the typed character may wait. React puts the old text back
        into the controlled input until the transition commits, so a key pressed
        in that gap is added to the old text and earlier letters are lost. Keep
        the input urgent and put the expensive result behind the deferred value
        or the transition. React can pause a background render between
        components, but not in the middle of one: here the chart is built inside
        a single component, so a key pressed during that build still waits for
        it to end.
      </p>
      <p>
        React 18 and React 19 share these rules. The visible difference is in
        what a transition may start: React 18 expects a synchronous
        function in <code>startTransition</code>, while React 19 also accepts an
        async function, the Actions model, for work such as an async request
        followed by a state update. Neither version turns a transition into a
        delay by itself; if a render is slow and the input state is in it, the
        typing still waits.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: the blocking filter</h3>
      <p>
        Select the Bad &quot;the blocking filter&quot; variant and type a few
        characters quickly. The characters appear only after the whole chart
        list has been rebuilt, so the text in the box lags behind your fingers;
        the input delay meter shows a large number that grows with the chart
        work. In the Timeline each keystroke gives two commits: the first holds
        the new text and the chart together, and the second, made when the delay
        meter saves its number, builds the chart again. The Profiler shows the
        same two slow commits, and the Performance panel shows one long task.
      </p>
      <p>
        Why: the component builds the chart during every render, and the
        keystroke&apos;s <code>setInput</code> schedules a render of that same
        component. React cannot commit the new input text before the render
        finishes, so the character waits for work it does not depend on. The
        Good variant moves the chart behind a deferred value (and memoises the
        calculation), so the urgent commit only shows the new text.
      </p>

      <h3>Bad: transition for the input</h3>
      <p>
        Select the Bad &quot;transition for the input&quot; variant and press
        two or three keys almost at once, faster than the chart can be rebuilt.
        &quot;Keystrokes delivered&quot; counts every key, but &quot;Text in
        the box&quot; ends up with letters missing: a very fast
        &quot;queue&quot; can leave only &quot;e&quot;.
        The status line says &quot;Input updating...&quot; while the old text is
        still in the box. Type slowly, one letter at a time, and nothing is
        lost, so the bug is easy to miss.
      </p>
      <p>
        Why: the handler calls <code>setText</code>, the value of the controlled
        input, inside <code>startTransition</code>. A transition is allowed to
        wait and may be interrupted, which is right for the chart result and
        wrong for the text the user is typing: the input &quot;value&quot; prop
        keeps the old string until the transition commits, and React writes that
        old string back into the box. The next key is added to the old text, so
        the letter before it is gone. React&apos;s own rule is the same:
        keep updates that drive an input urgent, and defer the expensive result
        that depends on them.
      </p>
    </div>
  );
}

export const a05Lesson: Lesson = {
  id: 'a05',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Staying responsive with transitions',
  plainGoal:
    'Keep typing responsive while a heavy chart list catches up, then see what goes wrong when every keystroke blocks on the chart or when the input itself is put in a transition.',
  variants: a05Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Profiler',
      steps: [
        'Open the Profiler, start recording and type one character in the Good variant: the first commit is short, and the chart arrives later in a separate background commit (a short commit from the delay meter comes between them).',
        'Switch to the Bad "the blocking filter" variant and type one character: the first long commit contains both the new text and the chart, so the typing waited for the chart. A second long commit follows when the delay meter saves its number.',
        'Select a long commit: the time is spent in FilterChart or BlockingFilter, because each builds the chart itself; the difference is whether the commit that shows the new letter is slow.',
      ],
    },
    {
      tool: 'Performance panel (long tasks)',
      steps: [
        'Record a few keystrokes in the Bad variant and read the long tasks: each keystroke is one long task, and the input painting is stuck behind it.',
        'Record the same keystrokes in the Good variant: the urgent input work is a short task and the chart work is a separate, later task.',
      ],
    },
    {
      tool: 'the on-screen input delay meter',
      steps: [
        'Type quickly in the Good variant: the delay stays near zero and the chart list dims with an "updating..." note until it catches up.',
        'Type the same keys in the Bad "the blocking filter" variant: the delay reads about the time of one chart build (tens of milliseconds) on every keystroke.',
        'In the Bad "transition for the input" variant, press two or three keys almost at once and compare the keystroke count with the text in the box: the box ends up shorter, because the input itself is being deferred.',
      ],
    },
  ],
  versions: {
    same: 'useDeferredValue and the isPending flag returned by useTransition work the same way in React 18 and 19: a deferred value lags behind the urgent one and catches up in a background render, and isPending is true while a transition is in progress.',
    changed: {
      r18: 'startTransition is meant for a synchronous function: if you pass an async one, updates after an await are not part of the transition and isPending does not wait for them.',
      r19: 'A transition may also start an async function (the Actions model): React keeps isPending true while the async work runs. A state update after an await still has to be wrapped in startTransition again to be part of the transition.',
      note: 'Neither version makes a transition a fixed delay or a background thread: the work is still JavaScript on the main thread, and React can interrupt or discard a background render. Async transitions are new in 19; deferred values and isPending are unchanged.',
    },
    newIn19: true,
    source: [
      'https://react.dev/reference/react/useTransition',
      'https://react.dev/blog/2024/12/05/react-19#actions',
    ],
  },
  review: [
    {
      snippet: `function Search() {
  const [text, setText] = useState('');
  const deferredText = useDeferredValue(text);

  return (
    <input
      type="search"
      value={deferredText}
      onChange={(event) => setText(event.currentTarget.value)}
    />
  );
}`,
      question:
        'This box is on a page that takes a while to render. When the user types quickly, letters show up late or go missing. What is the most likely explanation?',
      choices: [
        'The controlled input is fed the deferred value, so its own text is the work that waits; the input needs the urgent value',
        'useDeferredValue does not work on strings, only on objects',
        'setText must be wrapped in startTransition for typing to show',
      ],
      answer: 0,
      why: 'The input value comes from deferredText, so React writes the previous string back into the box while the new one waits, and the next key is added to that old text. Defer the expensive result built from the text, not the text that the input itself displays. Passing text to value (and computing the list from deferredText) makes the keystroke urgent again.',
    },
    {
      snippet: `function Chart({ filter }: { filter: string }) {
  const rows = buildChartRows(filter);
  return <ul>{rows.map((row) => <li key={row.id}>{row.label}</li>)}</ul>;
}

function Page() {
  const [filter, setFilter] = useState('');
  return (
    <>
      <input value={filter} onChange={(event) => setFilter(event.currentTarget.value)} />
      <Chart filter={filter} />
    </>
  );
}`,
      question:
        'Typing in the filter lags behind the keyboard. Which change addresses the cause?',
      choices: [
        'Defer the chart filter with useDeferredValue and memoise the chart calculation, so the input commit does not wait for it',
        'Add more state so the chart renders more often',
        'Move the input into a transition as well, so both updates are non-urgent',
      ],
      answer: 0,
      why: 'The chart is rebuilt inside the same render that shows the new input text, so the input waits for it. Keeping the input urgent and letting the chart consume a deferred, memoised filter separates the two commits. Moving the input into a transition would make the typing wait even more.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain useTransition and useDeferredValue. I understand components, props, state, rendering, the commit phase and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a heavy list rendered synchronously on every keystroke, and the input's own state put in a transition), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: [],
  pitfalls: ['typing-feels-slow'],
  // Section a05 names describe, order and hypothesis; they are filled in for
  // the two Bad variants.
  troubleshooting: {
    describe:
      'Reproduce with one keystroke at a time and write down expected and actual: the box should show the character immediately, while the chart may lag. In the Bad "the blocking filter" variant the character itself is late; in the Bad "transition for the input" variant the keystroke count is immediate but the text in the box loses letters when you type fast. Note which part is slow (input, chart, or both) and whether the delay meter moves.',
    order:
      'Read the Timeline in order. In the Good variant a keystroke produces a short urgent commit that shows the text, then a later background commit that replaces the chart rows; the stale note appears between them. In the Bad "the blocking filter" variant the keystroke produces one long render-and-commit that contains both the input and the chart, which is why the text could not appear earlier (a second commit follows for the delay meter). In the Bad "transition for the input" variant the urgent keystroke count commits first while the input text and chart wait for a later transition commit.',
    hypothesis:
      'Hypothesis 1: the input state is urgent, but the heavy chart is in the same render, so the commit waits for the chart. Test it by moving the chart behind useDeferredValue and memoising the calculation (or by removing the chart): the input delay drops at once, and the chart still arrives. Hypothesis 2: the input state itself is in a transition, so the box is not allowed to update urgently. Test it by calling setText outside startTransition and deferring only the chart: the text appears with each keystroke while the chart still catches up.',
  },
};
