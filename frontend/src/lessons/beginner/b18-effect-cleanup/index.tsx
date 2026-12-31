// Lesson b18: useEffect 2: cleanup (docs/architecture/curriculum.md, beginner
// track, Clock & Counter lab; docs/architecture/lesson-spec.md sections 2 and
// 5). The demos live beside this file; `variants.ts` collects them so the
// "Clock runs faster" Field Guide entry shows the same Good and Bad code.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b18Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Some things keep going on their own: a timer that ticks every second, a listener
        that waits for the window to change size, a request that is still on its way back.
      </p>
      <p>
        If a component starts one of them, the component has to stop it again when it goes
        away. Think of a kitchen timer: starting it is easy, but if you leave the kitchen
        and never turn it off, it keeps ringing in a room nobody is in.
      </p>
      <p>
        React gives you one place for the turn-it-off step: the effect returns a small
        function, and React calls it before the effect runs again and when the component is
        removed. The Good clock does that for its timer, its window listener and its
        request. Each Bad clock forgets one of those stops, and the panels show what is
        left behind.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        An <Term id="effect">effect</Term> runs after the <Term id="commit">commit</Term>.
        If it starts something outside React - an <Term id="interval">interval</Term>, a
        window listener, a request - it must return a <Term id="cleanup">cleanup</Term>{' '}
        function. React runs that cleanup before the next run of the same effect and on{' '}
        <Term id="unmount">unmount</Term>. The component that starts a resource owns
        stopping it.
      </p>
      <p>
        The <Term id="dependency-array">dependency array</Term> decides when the effect
        runs again. With an empty array the effect runs once per mount, so its cleanup runs
        once on unmount. In development, <Term id="strict-mode">StrictMode</Term> runs
        setup, cleanup and setup again, which is how it surfaces a missing cleanup: the
        extra events are marked dev-only re-run in the Timeline.
      </p>
      <p>
        The late request is the async version of the same rule. The cleanup aborts the
        request, so a response that arrives after unmount cannot call setState. Without
        that, the setter writes to a component that is no longer mounted.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: no interval cleanup</h3>
      <p>
        Every mount starts another interval and none is ever cleared. After Unmount the
        State &amp; leaks panel keeps the interval alive as a leak, the Timeline shows no
        cleanup for it, and it goes on logging setState Clock lines. With StrictMode off,
        a remounted clock still ticks once per second, because it is a new instance and
        the old interval updates the removed one. With StrictMode on, the extra setup puts
        two intervals on the same clock, so it ticks twice as fast.
      </p>
      <p>
        Why: the effect starts an interval and returns nothing, so React has nothing to run
        when the effect is replaced or the component is removed.
      </p>

      <h3>Bad: resize listeners pile up</h3>
      <p>
        Every mount adds another window resize listener, so one resize event runs all of
        them: the Timeline shows a setState Clock line for each, including listeners left
        by removed clocks. After Unmount the State &amp; leaks panel lists the listeners
        as leaks.
      </p>
      <p>
        Why: the effect adds the listener but never removes it. removeEventListener matches
        by function identity, so the cleanup has to pass the same function that was added.
      </p>

      <h3>Bad: late update after unmount</h3>
      <p>
        Unmount the demo while the lap labels are still loading. The request finishes later
        and a setState line appears after the unmount line in the Timeline; the labels are
        written to a component that is gone.
      </p>
      <p>
        Why: nothing aborts the request and nothing checks whether the component is still
        mounted, so the promise calls setLaps anyway.
      </p>
    </div>
  );
}

export const b18Lesson: Lesson = {
  id: 'b18',
  track: 'beginner',
  lab: 'clock',
  title: 'useEffect 2: cleanup',
  plainGoal:
    'Watch a timer, a listener and a request outlive their component, then add the cleanup that stops each one.',
  variants: b18Variants,
  controls: ['mount', 'strict', 'slowNetwork'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'StrictMode (this lab)',
      steps: [
        'Turn StrictMode on in the demo controls and open the Timeline.',
        'Read the mount: effect setup, cleanup, then setup again.',
        'The second run and the cleanup before it end with "dev-only re-run". That is React checking that your cleanup can run and your effect can start again.',
      ],
    },
    {
      tool: 'State & leaks tab',
      steps: [
        'Unmount the demo with the Mount/Unmount control.',
        'Read the Alive resources list.',
        'A resource that outlived its owner says "LEAK: owner unmounted" in words, not only in colour.',
      ],
    },
    {
      tool: 'React DevTools > Components',
      steps: [
        'Select Clock in the Components tree and read the Hooks panel.',
        'It shows state and effects, not running intervals or listeners, so use State & leaks to find what was never stopped.',
        'The lab adds its own Ref and effect hooks to that list, so count the hooks your file declares, not every row.',
      ],
    },
  ],
  versions: {
    same: 'Effects and their cleanups behave the same in React 18 and 19: an effect runs after commit, and its cleanup runs before the next run and on unmount. In development, StrictMode runs effect setup, cleanup and setup again in both versions.',
    changed: {
      r18: `// React 18: the callback is called with null when the element is removed
let attached: HTMLDivElement | null = null;

<div
  ref={(node) => {
    if (node === null) {
      attached?.removeEventListener('scroll', onScroll);
    } else {
      attached = node;
      node.addEventListener('scroll', onScroll);
    }
  }}
/>`,
      r19: `// React 19: the ref callback returns its cleanup function
<div
  ref={(node) => {
    node.addEventListener('scroll', onScroll);

    return () => node.removeEventListener('scroll', onScroll);
  }}
/>`,
      note: 'React 19 lets a ref callback return a cleanup function. In React 18 the callback is called with null when the element is removed, so the old code kept the node and detached the listener itself.',
    },
    newIn19: true,
    source: [
      'https://react.dev/reference/react/StrictMode',
      'https://react.dev/blog/2024/12/05/react-19',
    ],
  },
  review: [
    {
      snippet: `useEffect(() => {
  const handle = setInterval(() => setCount((value) => value + 1), 1000);
}, []);`,
      question:
        'With StrictMode on the clock counts twice per second, and the interval keeps running after unmount. What is missing?',
      choices: [
        'A cleanup that calls clearInterval(handle)',
        'A call to clearInterval before setInterval',
        'A key on the Clock component',
      ],
      answer: 0,
      why: 'The effect starts an interval and returns nothing, so every setup adds another interval (StrictMode runs setup twice) and unmount never stops one.',
    },
    {
      snippet: `useEffect(() => {
  const onResize = () => setWidth(window.innerWidth);
  window.addEventListener('resize', onResize);
  return () => window.removeEventListener('resize', () => setWidth(window.innerWidth));
}, []);`,
      question: 'The handler still fires more often after each remount. Why does the cleanup not help?',
      choices: [
        'It removes a different function than the one it added',
        'The dependency array is empty',
        'window.addEventListener is the wrong API',
      ],
      answer: 0,
      why: 'removeEventListener matches by function identity. The new arrow function in the cleanup is a different listener, so the added one stays registered.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain effect cleanup to me. I understand state, rendering and the dependency array.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership', 'effects-sync'],
  pitfalls: ['clock-runs-faster', 'handler-fires-many-times', 'late-update-after-unmount'],
  troubleshooting: {
    describe:
      'Expected: one tick per second, and nothing left running after Unmount. Actual: with StrictMode on the clock ticks twice per second, and after Unmount the Timeline keeps logging setState Clock lines.',
    locate:
      'The Clock component in the demo; the State & leaks tab shows the extra interval.',
    owner:
      'Clock owns the interval it starts in its effect. Nothing outside Clock can clear that handle, so Clock has to return the cleanup.',
    inspect:
      'State & leaks lists every interval that outlived its clock, marked "LEAK: owner unmounted". React DevTools does not show running intervals.',
    order:
      'Timeline: effect run Clock#1 (first run) appears twice with no cleanup between them; after the unmount line the interval still fires.',
    hypothesis:
      'The effect has no cleanup. Return a function that calls clearInterval(handle), then repeat the Unmount and Mount steps.',
    prevent:
      'StrictMode in development, the hooks lint rule, and a test that unmounts the clock and checks that no resource stays alive.',
  },
};
