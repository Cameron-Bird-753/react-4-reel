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
        exactly backwards.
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
        that showing the typed character may wait, so the controlled input falls
        behind the keyboard. Keep the input urgent and put the expensive result
        behind the deferred value or the transition.
      </p>
      <p>
        React 18 and React 19 share these rules. The visible difference is in
        what a transition may start: React 18 accepts only a synchronous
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
        work. In the Timeline there is one long commit per keystroke, with the
        input and the chart in the same render; the Profiler shows the same
        long commit, and the Performance panel shows it as a long task.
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
        Select the Bad &quot;transition for the input&quot; variant and type
        quickly. &quot;Keystrokes delivered&quot; moves at once, but
        &quot;Text in the box&quot; stays behind: characters appear late, or two
        arrive together, and the status line says &quot;Input
        updating...&quot; while the old text is still visible. The chart does
        update in the background, but the input itself is now part of the
        waiting work.
      </p>
      <p>
        Why: the handler calls <code>setText</code>, the value of the controlled
        input, inside <code>startTransition</code>. A transition is allowed to
        wait and may be interrupted, which is right for the chart result and
        wrong for the text the user is typing: the input &quot;value&quot; prop
        keeps the old string until the transition commits, so the box cannot
        show each keystroke at once. React&apos;s own rule of thumb is the same:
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
        'Open the Profiler, start recording and type one character in the Good variant: the urgent commit is short, and the chart arrives in a separate background commit.',
        'Switch to the Bad "the blocking filter" variant and type one character: a single long commit contains both the input and the chart, so the typing waited for the chart.',
        'Select a commit and sort by render duration: the chart list is the expensive part in both variants; the difference is which commit contains it.',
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
        'Type the same keys in the Bad "the blocking filter" variant: the delay climbs, and the number is large before the text appears.',
        'In the Bad "transition for the input" variant, watch the urgent keystroke count run ahead of the text in the box: that gap is the input itself being deferred.',
      ],
    },
  ],
  versions: {
    same: 'useDeferredValue and the isPending flag returned by useTransition work the same way in React 18 and 19: a deferred value lags behind the urgent one and catches up in a background render, and isPending is true while a transition is in progress.',
    changed: {
      r18: 'startTransition accepts a synchronous function only; it cannot await inside the transition.',
      r19: 'A transition may also start an async function (the Actions model): React keeps isPending true while the async work runs and applies the state updates when it finishes.',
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
        'The user types quickly and the text in the box appears late, in bursts. What is the most likely explanation?',
      choices: [
        'The controlled input is fed the deferred value, so its own text is the work that waits; the input needs the urgent value',
        'useDeferredValue does not work on strings, only on objects',
        'setText must be wrapped in startTransition for typing to show',
      ],
      answer: 0,
      why: 'The input value comes from deferredText, so React may keep the previous string on screen while the new one waits. Defer the expensive result built from the text, not the text that the input itself displays. Passing text to value (and computing the list from deferredText) makes the keystroke urgent again.',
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
      'Reproduce with one keystroke at a time and write down expected and actual: the box should show the character immediately, while the chart may lag. In the Bad "the blocking filter" variant the character itself is late; in the Bad "transition for the input" variant the keystroke count is immediate but the text in the box arrives late or in a burst. Note which part is slow (input, chart, or both) and whether the delay meter moves.',
    order:
      'Read the Timeline in order. In the Good variant a keystroke produces a short urgent commit that shows the text, then a later background commit that replaces the chart rows; the stale note appears between them. In the Bad "the blocking filter" variant the keystroke produces one long render-and-commit that contains both the input and the chart, which is why the text could not appear earlier. In the Bad "transition for the input" variant the urgent keystroke count commits first while the input text and chart wait for a later transition commit.',
    hypothesis:
      'Hypothesis 1: the input state is urgent, but the heavy chart is in the same render, so the commit waits for the chart. Test it by moving the chart behind useDeferredValue and memoising the calculation (or by removing the chart): the input delay drops at once, and the chart still arrives. Hypothesis 2: the input state itself is in a transition, so the box is not allowed to update urgently. Test it by calling setText outside startTransition and deferring only the chart: the text appears with each keystroke while the chart still catches up.',
  },
};
