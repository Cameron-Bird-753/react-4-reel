// Lesson a12: Advanced capstone: review the Dashboard
// (docs/architecture/lessons-m16-spec.md section 0 and section a12,
// docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11,
// docs/architecture/curriculum.md the advanced "Capstone: review a mini code
// base" line and the seven-step troubleshooting method). The two demos live
// beside this file: the Good dashboard after the review and the Bad dashboard
// with the eight seeded bugs the advanced track taught. The lesson text is the
// review itself: for each symptom the learner writes a review comment and gives
// it a severity.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a12Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A dashboard is a noticeboard for a team. Widgets, a filter, a live
        feed and a settings panel are the notes pinned to it. When the board
        was made by someone else, the job is not to rewrite it from scratch:
        it is to walk along the board, read each note, and say clearly what is
        wrong and how much it matters.
      </p>
      <p>
        Think of a careful review of a shared recipe. You do not cook the whole
        meal again. You read the steps in order, stop where a step cannot work,
        and write a note the cook can act on: &quot;the oven temperature is
        missing&quot;, not &quot;this is bad&quot;. A review comment is that
        note: what you saw, where you saw it, and what would fix it. The
        dashboard has eight notes like that, one for each mistake planted in it.
      </p>
      <p>
        The review also needs an order. A note that the page shows the wrong
        number is more urgent than a note about a tidy-up, and a field a
        keyboard user cannot reach is more urgent than a slow chart. Each note
        is also worked out in a fixed order, the seven-step method from the
        course: describe what you see, find the component, find who owns the value, inspect it, read the
        order of events, test one change, then prevent the bug from coming
        back.
      </p>
      <p>
        Try two of the fixes yourself in the Sandbox:{' '}
        <a href="#/sandbox?starter=a12-analytics">the analytics that sends twice</a> and{' '}
        <a href="#/sandbox?starter=a12-duplicate-id">the two fields that share one id</a>. The
        Sandbox runs your code in a locked frame on this computer.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        This capstone is a code review, not a new API. A{' '}
        <Term id="code-review-comment">code review comment</Term> names one
        finding: the symptom the learner can see, the evidence that locates it,
        the cause, and the smallest fix. One comment per finding keeps the
        review actionable. A <Term id="severity">severity</Term> says how much
        the finding matters, usually on a small scale such as low, medium and
        high, so the owner knows what to fix first. A wrong number that users
        act on is high; a duplicated id that breaks label focus is medium; a
        clear name for an unchanged value is low.
      </p>
      <p>
        The Bad dashboard plants one bug from each advanced lesson. The memo
        rows receive a new object and a new handler on every parent render, so
        <code>memo</code> cannot compare props and every row re-renders (a02).
        The filter rebuilds the whole grid during the keystroke, with no
        deferred value or transition, so the input waits for work it does not
        depend on (a05); with only eight rows the wait is too short to feel. A new promise is created during render and passed to
        <code>use</code>, so every Suspense retry starts the request again; a
        module-level guard stops it after ten attempts (a06). The hand-made
        optimistic name is written before the server answers, and the catch
        block never restores the last saved name (a07). The feed widgets copy
        the external store into their own state in an effect, so two copies can
        land in different commits (a08). The settings overlay is a div with no
        role, accessible name, focus handling or Escape key (a09). Two field
        copies hard-code the same <code>id</code>, so the second label points
        at the first input (a10). The analytics effect sends on every setup and
        keeps no record, so StrictMode&apos;s development double run sends
        twice (a11).
      </p>
      <p>
        The Good dashboard shows most of the same features without those mistakes. It has no
        revenue widget and no burst button. Its rows get stable props, the urgent filter value drives the input while a
        deferred copy drives the list, the feed is read with
        <code>useSyncExternalStore</code>, the analytics effect dedupes by a
        stable event id and cleans up, and the dialog uses <code>useId</code>,
        <code>role=&quot;dialog&quot;</code>, <code>aria-modal</code>, a focus
        trap, focus return and a save that rolls back.
      </p>
      <p>
        Each finding follows the seven-step troubleshooting method: describe,
        locate, find the owner, inspect, read the order of events, change one
        thing, prevent. The panels are the evidence: the DOM panel for duplicate
        ids, the Timeline for effects that run too often and for dev-only
        re-runs, the State and leaks panel for hook values and copied state, the
        on-screen request count for requests that start again, and the Accessibility pane
        for a dialog that is not a dialog.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: the dashboard with eight seeded bugs</h3>
      <p>
        Select the Bad &quot;the dashboard with eight seeded bugs&quot; variant
        and read it the way a reviewer reads a pull request. The page does not
        crash, so every finding has to come from evidence: a number in a panel,
        a label that focuses the wrong field, a request that starts again, a log
        line with two values. The Review below is the set of comments a learner
        would write, one per finding, grouped by the Field Guide category and
        with the evidence each comment cites.
      </p>
      <p>
        The quickest evidence on screen: type in the filter and watch every row
        count another render; send a feed burst and read two different values at
        once (for 80 ms, so read the Timeline); open the settings overlay and Tab
        past its Close button into the page behind; click the second
        &quot;Name&quot; label and watch focus jump to the first field; and
        turn StrictMode on to see the analytics count reach two. The Timeline
        marks the repeated effect run as dev-only, the DOM panel shows the
        duplicated id, and the revenue widget reports that its request started ten
        times before the guard stopped it.
      </p>

      <h4>Review</h4>
      <details>
        <summary>Performance: the memoised rows still render on every keystroke</summary>
        <p>
          Symptom: each widget row counts another render whenever the filter
          changes, although its data did not change.
        </p>
        <p>
          Evidence: the per-row &quot;renders&quot; count on screen and the
          React DevTools Profiler, where &quot;Why did this render?&quot; lists
          changed props for a row whose values are unchanged. The parent passes
          a new style object and a new inline handler on every render.
        </p>
        <p>
          Review comment: memo compares props with Object.is; the style object
          and the handler are new references each render. Pass a stable style
          (or a boolean) and a useCallback handler. Severity: medium.
        </p>
      </details>
      <details>
        <summary>Performance: the filter waits for the whole grid</summary>
        <p>
          Symptom: none you can feel with eight rows. A typed character can only
          appear after the grid has rendered, so a large grid would make the box
          lag behind the keyboard.
        </p>
        <p>
          Evidence: the code filters and renders the grid from the same state the
          input uses, and the Timeline shows one commit for each keystroke, with
          no separate, later render for the list.
        </p>
        <p>
          Review comment: the expensive list is part of the urgent render. Read
          a deferred filter value (useDeferredValue) or wrap the list update in
          a transition so the input commits first. Severity: medium.
        </p>
      </details>
      <details>
        <summary>Async and data: a new promise on every render starts the request again</summary>
        <p>
          Symptom: the revenue widget keeps loading until the guard shows
          &quot;Stopped after 10 requests&quot;.
        </p>
        <p>
          Evidence: the on-screen message reports ten requests started. The
          Timeline does not list the retries, and the requests are simulated, so
          the Network panel stays empty.
        </p>
        <p>
          Review comment: a promise created during render is a new thenable on
          every attempt, so each retry starts the work again. Create or cache
          the promise outside render (or in a cache the router owns) so the
          retry reads the same promise. Severity: high.
        </p>
      </details>
      <details>
        <summary>Async and data: the optimistic name never rolls back</summary>
        <p>
          Symptom: with &quot;Server rejects the save&quot; on, the error appears
          but the wrong name stays on screen.
        </p>
        <p>
          Evidence: the error message shows the save was rejected; the State and
          leaks panel shows the name state still holding the new value after the
          failure.
        </p>
        <p>
          Review comment: keep the last saved name and restore it in the catch
          block, or use useOptimistic plus an action so React discards the
          optimistic value when the action settles. Severity: high.
        </p>
      </details>
      <details>
        <summary>State and ownership: two feed widgets disagree inside one commit</summary>
        <p>
          Symptom: after a burst the north widget shows the new number while the
          south widget still shows the old one, for about 80 ms.
        </p>
        <p>
          Evidence: the Timeline shows the North copy commit first and the South
          copy commit after its 80 ms timeouts; this dashboard has no commit log
          like the one in lesson a08.
        </p>
        <p>
          Review comment: each widget copies the store in an effect, so the
          copies are written after the commit and at different times. Read the
          store during render with useSyncExternalStore; the store is the single
          owner. Severity: high.
        </p>
      </details>
      <details>
        <summary>Accessibility: the overlay is not a dialog</summary>
        <p>
          Symptom: the settings panel looks like a dialog but the accessibility
          tree has no dialog, focus stays behind it and Escape does nothing.
        </p>
        <p>
          Evidence: the Components tree and the browser Accessibility pane show
          no dialog role or name; Tab is not kept inside, so after Close it moves
          on through the page behind the overlay.
        </p>
        <p>
          Review comment: use role=&quot;dialog&quot;, aria-modal and a labelled
          title, move focus in, trap Tab, close on Escape and return focus. A
          real button to open it and a described panel are part of the fix.
          Severity: medium.
        </p>
      </details>
      <details>
        <summary>Accessibility: two fields share the id &quot;widget-name&quot;</summary>
        <p>
          Symptom: clicking the second &quot;Name&quot; label focuses the first
          copy&apos;s input.
        </p>
        <p>
          Evidence: the Elements panel shows two elements with id
          &quot;widget-name&quot;; the Accessibility pane shows the second input
          without its own label.
        </p>
        <p>
          Review comment: a document keeps one element per id. Give each field a
          unique id with useId and point its label at that id. Severity: medium.
        </p>
      </details>
      <details>
        <summary>Effects and cleanup: the analytics effect is not idempotent</summary>
        <p>
          Symptom: with StrictMode on, one page view produces two analytics
          events.
        </p>
        <p>
          Evidence: the Timeline shows the effect run a second time, marked as
          development-only (SeededDashboardBugs#1; it has no cleanup line of
          its own, because it returns none), and the analytics counter reads two
          sends.
        </p>
        <p>
          Review comment: give the page view a stable id, record it once, and
          return a cleanup for anything setup starts. Keep StrictMode on in
          development; turning it off hides the finding. Severity: medium.
        </p>
      </details>
    </div>
  );
}

export const a12Lesson: Lesson = {
  id: 'a12',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Advanced capstone: review the Dashboard',
  plainGoal:
    'Review a small Ops Dashboard that has eight seeded bugs, write one review comment with a severity for each finding, and use the seven-step method to gather the evidence before you write it.',
  variants: a12Variants,
  controls: ['mount', 'strict', 'slowNetwork', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Describe (expected vs actual)',
      steps: [
        'Write down what you expected and what the Bad dashboard actually shows before you touch anything: every visible row re-renders on a keystroke, one page view sends two analytics events (StrictMode on), the feed shows two numbers for a moment after a burst.',
        'Write the exact steps: which variant, which control, how many clicks, and whether StrictMode is on. A finding without steps cannot be reproduced by the owner.',
      ],
    },
    {
      tool: 'React DevTools Components picker + Elements',
      steps: [
        'Use the Components picker on a widget row to find the component that renders it, then read the Elements panel for the DOM it produced: two elements with id="widget-name" are visible there.',
        'Check the accessibility tree for the settings overlay: no role, no accessible name, and the fields behind it are still reachable.',
      ],
    },
    {
      tool: 'React DevTools "rendered by"',
      steps: [
        'Select a memoised row and follow "rendered by" up to the dashboard component, which builds the grid. It owns the data and the props, so a changed prop has to come from there.',
        'Compare the props the row receives with what the row displays: a new style object and a new handler are not data changes.',
      ],
    },
    {
      tool: 'React DevTools hooks + State and leaks panel',
      steps: [
        'Inspect the analytics component: the effect has no record of the event id, so a repeat setup cannot see that it already sent.',
        'Inspect the feed widgets: each one owns a copy of the store value instead of reading the store, and the State and leaks panel shows the copies.',
      ],
    },
    {
      tool: 'Timeline, Console and the screen',
      steps: [
        'Timeline: with StrictMode on the analytics effect runs a second time, marked as a development-only re-run; a filter keystroke produces one commit.',
        'Screen: the revenue request starts again on every Suspense retry until the guard stops it and reports the count; the rejected save is the failed request that the optimistic name ignores. Both requests are simulated, so the Network panel does not list them.',
        'Console: here it stays quiet. The rejected save is caught and the repeated requests print nothing, so a clean console does not clear any of these findings.',
      ],
    },
    {
      tool: 'One hypothesis, smallest change',
      steps: [
        'Pick one finding, write the cause as a single sentence, and change only the line that would fix it.',
        'Reset the demo (a new session) and reproduce the same steps. If the symptom changes but the others stay, the hypothesis was about that finding only; keep the review comments separate.',
      ],
    },
    {
      tool: 'Prevent (test, lint, StrictMode, type)',
      steps: [
        'Write the smallest check that would have caught the finding: a test that mounts with StrictMode, a test that counts requests, a test that asserts unique ids and label focus.',
        'Keep the hooks lint rule and the TypeScript checker on, and add the finding to the Field Guide entry so the next reviewer starts from the symptom.',
      ],
    },
  ],
  versions: {
    same: 'The review method does not change between React 18 and React 19: the seven steps, the panels and the Field Guide categories are the same, and every seeded mistake here also exists in React 18 code. The Good dashboard also uses APIs that arrived before React 19 (useSyncExternalStore since 18, useDeferredValue, useId), while the Bad promise-in-render demo shows the React 19 use( ) API; the finding is the unstable promise, not the version. The Sandbox page runs the same React 19 that the app uses.',
    source: 'https://react.dev/learn',
  },
  review: [
    {
      snippet: `import { useEffect } from 'react';

function Analytics() {
  useEffect(() => {
    sendEvent({ name: 'dashboard-opened' });
  }, []);
  return <p>Dashboard</p>;
}`,
      question:
        'A review of this component reports two analytics sends in development. Which review comment is the accurate one?',
      choices: [
        'The mount effect is not idempotent: StrictMode runs setup twice, so keep a record of sent event ids outside the component and check it before sending. Severity: medium.',
        'The empty dependency array is wrong; add the event object to the deps so the effect runs once.',
        'StrictMode is a development-only problem; turn it off in the app and the finding goes away.',
      ],
      answer: 0,
      why: 'A review comment names the cause and the fix, not a way around the symptom. StrictMode is the detector: the effect sends on every setup and has no stable id, so one page view becomes two events in development. Turning StrictMode off hides the finding instead of fixing it, and adding a new object to the deps would run the effect even more often.',
    },
    {
      snippet: `function NameFields() {
  return (
    <div>
      <label htmlFor="name">Name</label>
      <input id="name" />
      <label htmlFor="name">Backup name</label>
      <input id="name" />
    </div>
  );
}`,
      question:
        'Clicking the second label puts the cursor in the first input. Which review comment should go on this diff?',
      choices: [
        'Both fields hard-code id="name", so the second label addresses the first input; give each field its own id from useId. Severity: medium.',
        'The second input needs a key prop so React can tell the two fields apart.',
        'The label text should be the same for both fields so the browser can match them.',
      ],
      answer: 0,
      why: 'Ids must be unique in a document; getElementById and htmlFor resolve to the first match, so the second label points at the first input and the second input has no label of its own. useId gives each field instance its own stable id. A key is about list identity, not label association, and identical label text does not make two ids unique.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain how to review a small React dashboard for bugs, one finding at a time. I understand components, props, state, effects and cleanup, memo, Suspense and use, optimistic updates, useSyncExternalStore, portals and accessible dialogs, useId, StrictMode and the seven-step troubleshooting method.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a non-idempotent mount effect under StrictMode, and a memoised row that receives new props), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: [
    'ownership',
    'data-flow',
    'pure-render',
    'snapshot',
    'identity',
    'effects-sync',
    'async-order',
    'semantic-dom',
  ],
  pitfalls: [
    'memo-does-not-help',
    'typing-feels-slow',
    'suspends-forever',
    'optimistic-not-rolled-back',
    'widgets-disagree-mid-update',
    'screen-reader-says-nothing',
    'input-without-label',
    'analytics-sent-twice',
  ],
  troubleshooting: {
    describe:
      'Write down the expected and the actual result before touching code, with the exact steps: which variant, StrictMode on or off, how many keystrokes, which save is rejected. The Bad dashboard shows eight separate symptoms; a finding without steps and a screenshot or a counter value cannot be reproduced, so start with one symptom at a time (for example: "the second Name label focuses the first input").',
    locate:
      'Use the React DevTools Components picker on the element that shows the wrong thing, then the Elements panel for the DOM behind it. For the duplicate ids the Elements panel shows two elements with id="widget-name"; for the dialog the Accessibility pane shows a div with no role; for the memo rows the picker lands on a row and "rendered by" points at the dashboard component that builds the grid.',
    owner:
      'Walk up to the owner of the value. The memo row does not own its props: the dashboard component builds the style object and the handler while it renders the grid, so it is the owner. The feed widget does not own the reading: the store does, and the copy in the widget is a second owner. The optimistic name is owned by the settings component, so the rollback belongs there, not in the save button. The analytics event id is owned by the effect, so the dedupe belongs there.',
    inspect:
      'At the owner, read the hook values in React DevTools and the State and leaks panel: each feed widget holds its own copied number, the settings component keeps the new name after the failure, and the analytics effect has no id record. Compare the value before and after the action, not only at the end.',
    order:
      'Read the order on the Timeline, in the Console and on screen. With StrictMode on, the Timeline shows the analytics effect run a second time as a development-only re-run, and one commit for a filter keystroke. The revenue message counts the requests started by the retries, and the save error shows the rejected request. The order tells you whether the wrong value came from work that ran too often, too late, or at all.',
    hypothesis:
      'Write one sentence for one finding, change only that line, reset the demo and repeat the same steps. For example: "the south feed widget copies the store in an effect, so its value lands in a later commit"; fix that copy and the two numbers agree. Keep the other seven findings separate; a review with one cause per comment is easier to act on than one large rewrite.',
    prevent:
      'For each finding, write the smallest check that would have caught it: a StrictMode mount test for the analytics effect and the duplicate ids, a request-count test for the promise in render, a save that rejects for the rollback, a label-focus test for the ids, and a role query for the dialog. Keep the hooks lint rule, the TypeScript checker and StrictMode on, and link the Field Guide entry so the next reviewer starts from the symptom.',
  },
};
