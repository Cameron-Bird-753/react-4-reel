// Lesson a04: Batching and flushSync (docs/architecture/lessons-m15-spec.md
// section 0 and section a04, docs/architecture/lesson-spec.md sections 2, 5, 6,
// 10 and 11, docs/architecture/curriculum.md "State is a snapshot"). The demos
// live beside this file. The Good feed changes three states per action and
// renders once; the Bad demos read the DOM before React commits, and force a
// render for every update with flushSync.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a04Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Imagine a painter who looks after a wall of scoreboards. If you send
        three notes about three different boards, a patient painter finishes all
        three before walking over and repainting the wall once. That is what
        React does with several changes made in the same action: it collects
        them, works out the new screen once, and updates the page once. This
        collecting is called batching, and one action producing one repaint is
        the normal case, not a special trick.
      </p>
      <p>
        At first the painter only did this for notes handed over during a click
        or another event. Since React 18 the painter also collects notes that
        arrive from a timer or from a promise, which is why the phrase automatic
        batching appears: you do not ask for it, it just happens.
      </p>
      <p>
        Sometimes you cannot wait for the repaint. Suppose the click has to read
        a row that was just added so it can scroll to it: measuring the wall
        before the painter has updated it gives you the old wall. In that case
        you can tell React to stop collecting and apply the change right now.
        That command is flushSync, and it is a deliberate exception: asking for
        it after every change makes the painter repaint the whole wall three
        times for one click.
      </p>
      <p>
        The Good demo changes three values in a click, in a timeout and in a
        promise, and shows one render for each of those three actions; its one
        flushSync covers the scroll-to-the-new-row case. The first Bad demo reads the list before
        React has added the row and scrolls to the previous last row. The second
        Bad demo wraps every update in flushSync, so one click renders three
        times.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="batching">Batching</Term> is React grouping the state updates
        made in the same tick into one render: the setters queue work, and React
        runs one render with all the new values and one commit that updates the
        DOM. Updates made in a React event handler are batched, so a click that
        calls three setters renders once, and reading the DOM immediately after
        the setters still sees the previous render.
      </p>
      <p>
        <Term id="automatic-batching">Automatic batching</Term> extends the same
        grouping to updates that are not made inside a React event handler.
        Since React 18, the three setters above also produce one render when they
        run inside a timeout or a promise continuation. React 18 and 19 behave
        the same, so the result is one render per group of updates unless
        something flushes early.
      </p>
      <p>
        <Term id="flush-sync">flushSync</Term> is an escape hatch from
        react-dom: it runs the callback, then forces the queued updates to render
        and commit before it returns, so the next line can read the updated DOM.
        It is uncommon on purpose. Calling it once around the update a click must
        measure is reasonable; wrapping every update in its own flushSync turns
        one batched render into several synchronous renders and commits, and can
        also flush pending work that was not ready. React cannot flush in the
        middle of a render, so calling it during render, in an effect or in a
        class lifecycle method does not flush there: the callback still runs, but
        React logs a warning and renders later as usual; the place for it
        is an event handler (from an effect, defer it to a microtask).
      </p>
      <p>
        The two bad variants show the cost of getting this wrong. Reading the
        DOM right after a setter in an event handler reads the previous render,
        because the commit happens after the handler returns; the fix is to read
        after the commit in an effect, or to flush that one update. Wrapping
        every setter in flushSync replaces one render with three. Neither
        mistake changes the final state values; what changes is how many renders
        and commits the browser pays for, and which DOM the code sees when it
        reads during the action.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: read the DOM before the flush</h3>
      <p>
        Select the Bad &quot;read the DOM before the flush&quot; variant and
        click &quot;Add row and scroll&quot;. The list gains Row 10, but the
        status line says &quot;scrolled to row 9, newest is 10&quot;. The
        Timeline shows the render and commit for the click after the read (with
        StrictMode on, the extra dev-only render is marked as such): the handler
        queued the update, then asked the list for its last child while the list
        still showed the old render.
      </p>
      <p>
        Why: React batches the update with the rest of the click and commits it
        after the event handler returns, so inside the handler the DOM is still
        the previous render. The code scrolled to the old last row and reported
        it. Read after the commit in an effect, or wrap the single update in
        flushSync when this click must read the new DOM, as the Good variant
        does.
      </p>

      <h3>Bad: flushSync everywhere</h3>
      <p>
        Select the Bad &quot;flushSync everywhere&quot; variant and click once.
        Clicks, Updates applied and Stamps each move by one, but the render count
        jumps by three: with StrictMode on it jumps by six, because each of the
        three development renders runs twice. The Timeline shows three separate
        render-and-commit groups for the one click, and the Profiler records
        three commits where the Good variant records one.
      </p>
      <p>
        Why: each setter sits in its own flushSync, so React renders and commits
        before the next setter is called. Nothing in between reads the DOM, so
        the extra renders buy nothing. Batching the three updates into one render
        produces the same state and the same screen.
      </p>
    </div>
  );
}

export const a04Lesson: Lesson = {
  id: 'a04',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Batching and flushSync',
  plainGoal:
    'See three updates land in one render, then see what goes wrong when a click reads the DOM before React updates it and when every update is forced through flushSync.',
  variants: a04Variants,
  controls: ['mount', 'strict', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline: render count per click',
      steps: [
        'Open the Timeline, clear it, click once in the Good variant: the click produces one render and one commit, even though three pieces of state changed.',
        'Switch to the Bad "flushSync everywhere" variant and click once: three render-and-commit groups appear for that one click. With StrictMode on, each render also has a marked dev-only re-run.',
        'Switch to the Bad "read the DOM before the flush" variant and click once: the commit follows the click (with StrictMode on, the extra dev-only render is marked), which shows the status was written from the DOM before the commit.',
      ],
    },
    {
      tool: 'Profiler commits',
      steps: [
        'Start the React DevTools Profiler, record one click in the Good variant and stop: the commit list has one entry for the click.',
        'Do the same in the Bad "flushSync everywhere" variant: the commit list has three entries, because each flushSync commits on its own.',
        'In the Bad "read the DOM before the flush" variant, the single commit confirms the scroll answer came from the previous render, not from a missing render.',
      ],
    },
  ],
  versions: {
    same: 'Batching is the same in React 18 and 19: updates made in a React event handler are batched, and automatic batching also groups updates made in timeouts, promises and native event handlers since React 18. flushSync behaves the same in both versions: it forces the queued updates to render and commit before returning, and it is meant for the rare case where the next line must read the updated DOM.',
    source: [
      'https://react.dev/reference/react-dom/flushSync',
      'https://react.dev/learn/queueing-a-series-of-state-updates',
    ],
  },
  review: [
    {
      snippet: `function saveAndAnnounce(item: Item) {
  setItems((items) => [...items, item]);
  const last = listRef.current?.lastElementChild;
  announce(\`Added \${last?.textContent ?? 'nothing'}\`);
}`,
      question:
        'The announcement names the item that was last before the click, not the new one. What is the most likely explanation?',
      choices: [
        'The DOM still shows the render before the update, so the read happened before React committed; read in an effect or flush this one update',
        'setItems never commits when a ref is read in the same handler',
        'lastElementChild always skips the newest child',
      ],
      answer: 0,
      why: 'The setter queues an update, and React commits it after the event handler returns, so inside the handler the list is still the previous render and its last child is the old item. Moving the read into an effect that runs after the commit, or wrapping the update in flushSync when the handler itself must read the new DOM, fixes it. The bug is the timing of the read, not the setter or lastElementChild.',
    },
    {
      snippet: `function applyPreset() {
  flushSync(() => setFilter('queue'));
  flushSync(() => setPage(1));
  flushSync(() => setSelectedId(null));
}`,
      question:
        'One click runs these three lines, and each one changes its state. How many renders and commits does it cause, and why is that a problem?',
      choices: [
        'Three, because each flushSync renders and commits before the next line; batching the three updates would need one render',
        'One, because flushSync only marks the updates as urgent',
        'Two, because the first flushSync wraps the other two',
      ],
      answer: 0,
      why: 'flushSync does not batch towards later updates: it flushes the queued update immediately and returns after the render and commit, so each of the three calls produces its own pair. Nothing between the calls reads the DOM here, so batching all three setters in one event handler would produce the same state and screen with a single render. Keep flushSync for the one update whose DOM the next line must read.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain batching and flushSync. I understand components, props, state, rendering, the commit phase and state updates inside event handlers.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (reading the DOM right after a setter, and wrapping every update in flushSync), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['snapshot'],
  pitfalls: [],
  // The section names order and hypothesis; they are filled in for the two Bad
  // variants.
  troubleshooting: {
    order:
      'Reproduce one action at a time and read the Timeline in order. In the Bad "read the DOM before the flush" variant, the click queues the update, the handler reads the list, and only then do the render and commit lines appear; the status line names the old last row because it was written before the commit. In the Bad "flushSync everywhere" variant, one click produces three separate render-and-commit groups; the render count climbs by three (six with StrictMode on), which is the visible cost of flushing each update on its own.',
    hypothesis:
      'Hypothesis 1: a value read from the DOM is stale because the update was batched and the read happened before the commit. Test it by moving the read into a layout effect or effect that runs after the commit, or by wrapping that single update in flushSync; the read then sees the new row. Hypothesis 2: there are more renders than actions because updates are flushed separately. Test it by removing the flushSync wrappers and clicking once; the Timeline drops from three commits to one and the state values are unchanged.',
  },
};
