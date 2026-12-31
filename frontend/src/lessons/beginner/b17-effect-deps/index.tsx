// Lesson b17: useEffect 1: mount and dependencies (docs/architecture/
// lessons-m7-spec.md section b17 and section 0). The demos live beside this
// file; the lesson text follows docs/architecture/lesson-spec.md sections 2, 5,
// 6 and 11. The Good clock lists the step it reads in its dependency array and
// builds its settings object inside the effect; the Bad demos drop the array,
// leave out the step and put a fresh object in the deps.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b17Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Think of a standing order at a bank. You set it up once: every month,
        move 10 coins from the savings jar to the spending jar. The clerk does
        not need you to explain it again every time you walk past the desk. It
        repeats on its own, and it only has to change when you change the
        amount.
      </p>
      <p>
        An effect is like that standing order. It runs after the component
        appears, and then it can keep running on its own: a timer ticking, a
        listener waiting, a request coming back. In development, StrictMode runs
        it twice as a check, with a cleanup in between; the Timeline marks the
        second run dev-only, and production runs it once. The list at the end of
        the effect, the dependency array, is the part of the order that says what
        the effect reads. React reads that list to decide when the order has to
        be repeated with new numbers.
      </p>
      <p>
        The Good clock puts the step in that list, so a change from 1 s to 5 s
        restarts the timer with the new number; ticking alone changes nothing in
        the list, so the timer is not restarted. The Bad clocks leave the list
        out, forget the step, or put a brand-new object in it, and the panels
        show the timer running at the wrong times.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="use-effect">useEffect</Term> callback runs after the{' '}
        <Term id="commit">commit</Term>. Its second argument, the{' '}
        <Term id="dependency-array">dependency array</Term>, lists every value
        from the component that the effect reads. React compares each entry with
        the previous run using <code>Object.is</code>: the effect runs on mount,
        and then again only when one of those entries changed. In development
        StrictMode also runs the mount pass a second time (setup, cleanup,
        setup), which the Timeline marks dev-only. With no second argument,
        React has no list, so the effect runs after every commit; with an empty
        array it never re-runs on a dependency change (development's simulated
        second pass is the only extra run), so it must not read anything that
        can change.
      </p>
      <p>
        Every run sees the values of the render that scheduled it. A missing
        dependency means the effect keeps the values of an older render: the
        interval or listener closes over that older snapshot, which is a{' '}
        <Term id="stale-closure">stale closure</Term>. The fix is to list the
        value, or to move the work to where the value is current. The{' '}
        <Term id="exhaustive-deps">exhaustive-deps rule</Term> in the hooks lint
        plugin lists any value an effect reads that its dependency array is
        missing; it is off for the <code>*.bad.tsx</code> files of this lesson,
        which is why the Bad code has no disable comment and the bug reaches the
        screen.
      </p>
      <p>
        The Timeline prints one <Term id="effect-run">effect run</Term> line for
        each run, with the reason in brackets: <code>(first run)</code> on
        mount, <code>(deps changed: 0)</code> when the first entry changed, and{' '}
        <code>(no deps array)</code> for an effect without a dependency list.
        Those lines are the fastest way to see whether an effect runs too often
        or with the wrong values.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: no dependency array</h3>
      <p>
        Select the Bad &quot;no dependency array&quot; variant and watch the
        clock. It ticks once per second, but the line &quot;Effect runs so
        far&quot; climbs with every second instead of staying at its mount
        value. The Timeline shows an <code>effect run NoDepsArrayClock#1 (no
        deps array)</code> line after every render and every tick, with a{' '}
        <code>cleanup</code> before it and a new interval start after it. React
        DevTools shows the same hook being set up again and again.
      </p>
      <p>
        Why: without the second argument, React has no list to compare. Every
        render comes from a tick that changed <code>seconds</code>, so after
        every commit React runs the effect again: cleanup the old interval,
        start a new one. The clock keeps the right time only because the cleanup
        stops the interval it started; with no cleanup as well, the intervals
        would pile up (lesson b18).
      </p>

      <h3>Bad: missing dependency</h3>
      <p>
        Select the Bad &quot;missing dependency&quot; variant and change
        &quot;Tick every&quot; to 5 s. The select and the line &quot;Tick
        every: 5 s&quot; update, but the clock still adds 1 every second and the
        line &quot;Effect still adds: 1 s&quot; does not move. The Timeline shows
        the mount run (plus a dev-only re-run when StrictMode is on), but no{' '}
        <code>deps changed: 0</code> line appears after the change.
      </p>
      <p>
        Why: the effect reads <code>step</code>, but the dependency array is
        empty. React never re-runs the effect, so the interval and its callback
        keep the <code>step</code> from the first render: a stale closure. The
        new step is in state and on screen, but the running timer never sees it.
        Listing <code>step</code> in the array restarts the interval with the
        new value; the exhaustive-deps rule reports exactly this omission.
      </p>

      <h3>Bad: object in the dependency array</h3>
      <p>
        Select the Bad &quot;object in the dependency array&quot; variant. The
        run count races up and then the page settles on &quot;Stopped after 50
        runs (endless loop)&quot;. The Timeline fills with{' '}
        <code>effect run ObjectInDepsClock#1 (deps changed: 0)</code> lines even
        though the step never changed. Without the guard the page would keep
        rendering: a loop made by <code>useEffect</code> does not throw.
        Development React only prints a &quot;Maximum update depth
        exceeded&quot; error in the Console, and the loop goes on.
      </p>
      <p>
        Why: <code>const options = {'{ step }'}</code> builds a new object on
        every render, and React compares dependencies with <code>Object.is</code>
        . Two objects with the same contents are still two different objects, so
        the dependency changes on every render. The effect sets state, the state
        change renders again with another new object, and the next run is
        already scheduled: a loop caused by identity, not by the value. Creating
        the object inside the effect, or listing <code>step</code> itself, ends
        it.
      </p>
    </div>
  );
}

export const b17Lesson: Lesson = {
  id: 'b17',
  track: 'beginner',
  lab: 'clock',
  title: 'useEffect 1: mount and dependencies',
  plainGoal:
    'Watch when an effect runs: on mount (twice in development StrictMode) and again when a value it reads changes. The Bad variants run it on every render, keep an old value, and loop on a new object.',
  variants: b17Variants,
  controls: ['mount', 'strict', 'step'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline: "deps changed" lines (with Pause)',
      steps: [
        'In the Good variant, open the Timeline and press Pause, then step through the lines: the effect has one "first run" line on mount (with StrictMode on, also a dev-only cleanup and re-run), and ticking the clock adds only render, commit and setState lines.',
        'Change the step to 5 s: a new "effect run StepClock#1 (deps changed: 0)" line appears after the render that changed the select, plus a cleanup for the old interval.',
        'In the Bad "no dependency array" variant, every tick adds an "effect run ... (no deps array)" line, so the list grows with the clock.',
        'In the Bad "missing dependency" variant, changing the step adds no effect run line at all: the only effect run line is the mount run (plus its dev-only re-run when StrictMode is on).',
      ],
    },
    {
      tool: 'the hooks lint rule message',
      steps: [
        'In a project with the hooks lint plugin on, run the linter or open the editor on the Bad "missing dependency" code: react-hooks/exhaustive-deps names step as a missing dependency of the effect.',
        'The rule is switched off for this lesson\'s *.bad.tsx files on purpose, so the Wrong code reaches the screen; the Good file obeys it because it lists step.',
        'Run the linter on the Good file and notice that the effect has no warning: every value it reads from outside is in the dependency array.',
      ],
    },
    {
      tool: 'Console logs in the effect',
      steps: [
        'Add console.log("effect", step) as the first line inside the Good effect (in your own copy) and open the Console: it prints on mount (twice in development StrictMode), not on every tick, and again only when the step changes.',
        'In the Bad "missing dependency" variant the same log would print 1 at mount (twice with StrictMode on) and never again, while the select shows 5: the running effect is stuck on the first value.',
        'In the Bad "no dependency array" variant the log prints after every tick, one line per second.',
      ],
    },
  ],
  versions: {
    same: 'The dependency array and the effect run rules are the same in React 18 and 19: an effect runs after commit, runs again when an entry of its dependency array changes by Object.is, runs after every commit when there is no array, and runs once per mount with an empty array. In development, StrictMode runs effect setup, cleanup and setup again on mount in both versions, so an effect that starts a timer shows a dev-only re-run in the Timeline; production builds are not affected.',
    source: [
      'https://react.dev/learn/synchronizing-with-effects',
      'https://react.dev/learn/removing-effect-dependencies',
    ],
  },
  review: [
    {
      snippet: `function Clock({ step }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const handle = setInterval(() => {
      setSeconds((value) => value + step);
    }, step * 1000);

    return () => clearInterval(handle);
  }, []);

  return <p>Time: {seconds} s</p>;
}`,
      question:
        'The parent changes step from 1 to 5. What does the clock do, and why?',
      choices: [
        'It still adds 1 every second, because the effect keeps the first render\'s step',
        'It adds 5 every five seconds, because the interval reads the prop',
        'It throws, because step is used before it is in the dependency array',
      ],
      answer: 0,
      why: 'The empty dependency array tells React the effect never has to run again, so the interval and its callback close over the step from the first render. The prop changes, but the running timer reads the stale closure until the effect is allowed to run again.',
    },
    {
      snippet: `function Counter() {
  const [count, setCount] = useState(0);
  const options = { size: 1 };

  useEffect(() => {
    setCount((value) => value + options.size);
  }, [options]);

  return <p>Count: {count}</p>;
}`,
      question: 'Why does the count keep changing after the page has loaded?',
      choices: [
        'The options object is new on every render, so the effect sees a changed dependency and sets state again',
        'The effect has no dependency array, so it runs after every render',
        'The state updater function is called twice by StrictMode',
      ],
      answer: 0,
      why: 'Dependencies are compared with Object.is. A new object literal on each render has a different identity, so the effect runs, sets state, renders a new object, and runs again: a loop driven by identity. Creating the object inside the effect, or depending on size itself, breaks it.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain the useEffect dependency array to me. I understand components, state, rendering, effects and StrictMode.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an effect with no dependency array, and an effect with a missing dependency or a new object in the deps), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['effects-sync'],
  pitfalls: ['effect-runs-every-render', 'effect-uses-old-value'],
  // The section names order, inspect and prevent; they are filled in for the
  // missing-dependency bug.
  troubleshooting: {
    order:
      'In the Bad "missing dependency" variant, change the select to 5 s and follow the Timeline: the select change adds a render and a commit, but no effect run line. The last effect run is still the "first run" from mount, and the interval it started keeps firing with the old step. That separates "the screen did not update" from "the effect did not run".',
    inspect:
      'React DevTools > Components > MissingDepClock > Hooks shows step as 5 and the clock value going up by 1 on each tick. The demo line "Effect still adds: 1 s" shows the running interval\'s value; the Console log inside the effect (if you add one in your copy) printed 1 once and never 5. The value on screen and the value the effect uses disagree, which points at a dependency and not at the select.',
    prevent:
      'List step in the dependency array, keep the exhaustive-deps lint rule on so a missing value is reported before it ships, and add a test with fake timers: change the step, advance the timers and expect the tick to add the new amount. A fixed timer interval in the demo also shows the difference without waiting for a real second.',
  },
};
