// Lesson a06: Suspense, lazy and use (docs/architecture/lessons-m15-spec.md
// section 0 and section a06, docs/architecture/lesson-spec.md sections 2, 5, 6,
// 10 and 11, docs/architecture/curriculum.md "Async has no guaranteed order"
// and the Suspense line of the advanced track). The demos live beside this
// file. The Good dashboard gives each widget group its own Suspense boundary,
// reads a cached promise with `use` and loads a lazy widget on demand; the
// first Bad demo creates a new promise on every render; the second Bad demo
// wraps the whole grid in one boundary.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a06Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Picture a dashboard as a wall of small widgets. Each widget needs an
        answer from somewhere else, and some answers take a while. If the page
        waited for every answer before drawing anything, one slow widget would
        keep the whole wall blank. Instead React lets a widget say &quot;I am
        not ready yet&quot; and shows a small stand-in in its place: a loading
        line, a grey box, a message. The rest of the wall carries on.
      </p>
      <p>
        The stand-in is decided by a wrapper around the widget, and each wrapper
        can cover one small group. When the answer arrives, React tries the
        widget again and swaps the stand-in for the real thing. A second tool
        loads a widget&apos;s code only when it is first needed, like fetching a
        part from the storeroom instead of keeping every part on the shelf. That
        widget also shows its stand-in while its code travels.
      </p>
      <p>
        The demo&apos;s widgets read a request that hands back its answer later.
        The Good dashboard puts each widget group in its own wrapper, so the
        slow group waits on its own. The first Bad demo asks for a fresh answer
        on every single try, so the wrapper never gets a stable result and the
        loading line stays up; a guard stops the loop after ten requests. The second Bad demo puts one wrapper around the whole wall, so
        the slowest widget hides every other widget until it arrives.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A <Term id="suspense">Suspense</Term> boundary renders its children until
        one of them suspends, then shows its{' '}
        <Term id="fallback">fallback</Term> instead. A component suspends by
        throwing a pending promise during render; React catches it at the
        nearest boundary, shows the fallback, and retries the subtree when the
        promise settles. The boundary&apos;s scope is its children, so one
        boundary per widget group keeps the ready groups on screen while a slow
        group waits. The same boundary wraps the fallback markup the learner
        sees as a loading line.
      </p>
      <p>
        <Term id="lazy">lazy</Term> turns a dynamic import into a component: it
        takes a function that returns <code>import(&apos;./Widget&apos;)</code>{' '}
        and suspends while the module loads, then renders its default export.
        That splits the code into a separate chunk fetched on demand, which is
        why a lazy widget needs a Suspense boundary around it: without one, the
        first render has nothing to show. The Good demo imports its insights
        widget this way, so that module only loads when the dashboard first
        renders it.
      </p>
      <p>
        The <Term id="use-api">use</Term> hook reads a promise during render: it
        throws the pending promise to the nearest boundary, and when React
        retries, it returns the resolved value. The promise must be stable
        across renders, so a component reads it from a{' '}
        <Term id="promise-cache">promise cache</Term> keyed by the request (or
        receives it from outside the render). A promise created inside the
        component is new on every render: the retry suspends on different work,
        starts the request again and never commits, which is the first Bad
        demo&apos;s bug. Because the suspended component never commits, a ref or
        state inside it is lost on each attempt, so the demo&apos;s guard lives at
        module level and stops after ten requests.
      </p>
      <p>
        React 18 and React 19 share the boundary and the lazy rules; the main
        difference is where the promise comes from. In React 18 Suspense waits
        for lazy code and for data only through a library or framework that
        integrates with it. React 19 adds <code>use</code>, which reads a
        promise directly during render, so a component can suspend on data
        without a fetching library. Neither version makes a promise stable for
        you: caching the promise is the application&apos;s job in both.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: a new promise on every render</h3>
      <p>
        Select the Bad &quot;a new promise on every render&quot; variant and
        watch the loading line. It never becomes the widget: each attempt starts
        the request again, and after ten requests (a fraction of a second here)
        the guard commits a message saying that the loop stopped, with
        &quot;Requests started: 10&quot;. The Timeline shows one render line per
        attempt instead of one commit with the widget. The request is simulated,
        so the Network panel stays empty; with a real request it would list the
        same one over and over.
      </p>
      <p>
        Why: the component calls the request function in its own render, so
        every render builds a new promise and passes it to <code>use</code>.
        React suspends on the promise, retries when it settles, and the retry
        creates yet another promise before it can read a result. A promise read
        from a cache is the same object on the retry, so React can return its
        value and the widget commits.
      </p>

      <h3>Bad: one boundary for the whole grid</h3>
      <p>
        Select the Bad &quot;one boundary for the whole grid&quot; variant. The
        revenue widget is ready first, but its content stays hidden: the whole
        grid shows &quot;Loading the whole dashboard...&quot; until the slow
        latency widget arrives, and only then do both widgets appear together.
        The Good variant shows revenue about 0.4 seconds before latency; here
        that time is wasted, because the revenue data is ready but not shown.
      </p>
      <p>
        Why: a Suspense boundary shows one fallback for every child it wraps and
        waits for the last child that suspends. With a single boundary around
        both widget groups, the slowest group decides when the whole subtree is
        allowed to appear. Moving each widget group into its own boundary
        limits the wait to the group that is actually slow; the Good demo does
        exactly that.
      </p>
    </div>
  );
}

export const a06Lesson: Lesson = {
  id: 'a06',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Suspense, lazy and use',
  plainGoal:
    'Watch a dashboard fill in widget by widget while the rest of the page stays usable, then see what happens when a promise is recreated on every render or one boundary covers the whole page.',
  variants: a06Variants,
  controls: ['mount', 'strict', 'slowNetwork'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Network',
      steps: [
        'The widget data here is simulated, so no data request appears in the Network panel. Select the Bad "a new promise on every render" variant and read the message: "Requests started: 10". With a real request, the Network panel would list the same one again and again.',
        'Reload the page with the Good variant open and the Network panel recording: the lazy widget fetches its own module (LazyInsights) when it first renders.',
        'Compare the content on screen: in the Good variant the fast widget appears while the slow one still shows its loading line.',
      ],
    },
    {
      tool: 'React DevTools (the component tree)',
      steps: [
        'Open React DevTools > Components and select a widget on the page.',
        'Read the component tree upwards from the widget to the Suspense boundary that owns it; a widget group with its own boundary has its own place in that tree.',
        'In the Bad "one boundary for the whole grid" variant every widget is under the same boundary, which is why one fallback covers all of them. If a DevTools version does not draw Suspense nodes, the grouping is still visible in the fallbacks on screen.',
      ],
    },
    {
      tool: 'Timeline',
      steps: [
        'Read the Timeline in the Good variant: the ready widget group commits while the slow group is still showing its fallback, so the widget content arrives in more than one commit.',
        'In the Bad "one boundary for the whole grid" variant there are render lines and commits while the fallback is still up, but the grid content only appears with the last commit, after the slowest request.',
        'In the Bad "a new promise on every render" variant look for the repeated render attempts and the final guard message instead of one commit with the widget.',
      ],
    },
  ],
  versions: {
    same: 'A Suspense boundary with a fallback and a component loaded with lazy from a dynamic import work the same way in React 18 and React 19: the boundary shows the fallback while the child suspends and renders the child when the work finishes.',
    changed: {
      r18: 'Suspense can wait for lazy-loaded code and for data only through a library or framework that integrates with it; reading a data promise directly in a component is not part of the API.',
      r19: 'use reads a promise during render: the component suspends to the nearest boundary and re-renders with the resolved value when the promise settles, so data can suspend without a fetching library.',
      note: 'One more difference: when a component suspends, React 18 renders its siblings in the same boundary before it shows the fallback, while React 19 shows the fallback first and renders the siblings afterwards to start their requests early. Both versions need the same discipline: the promise passed in must be stable across renders, from a cache or created outside render. A new promise per render restarts the work on every retry, and lazy still needs a boundary above it.',
    },
    newIn19: true,
    source: [
      'https://react.dev/reference/react/use',
      'https://react.dev/reference/react/Suspense',
      'https://react.dev/blog/2024/04/25/react-19-upgrade-guide#improvements-to-suspense',
    ],
  },
  review: [
    {
      snippet: `function Widget({ id }: { id: string }) {
  const data = use(fetchWidget(id));
  return <p>{data.title}</p>;
}`,
      question:
        'The Suspense fallback stays on screen and the Network panel shows the same request repeatedly. What is the most likely cause?',
      choices: [
        'fetchWidget returns a new promise on every render, so each retry starts the request again',
        'use cannot read a promise that returns an object',
        'the Suspense boundary needs a key so it can retry',
      ],
      answer: 0,
      why: 'A promise created during render is new on every retry, so React never reads the same result twice. Cache the promise by id (or create it outside render) and the retry reads the resolved value instead of starting another request.',
    },
    {
      snippet: `function Dashboard() {
  return (
    <Suspense fallback={<p>Loading the dashboard...</p>}>
      <RevenueWidget />
      <LatencyWidget />
    </Suspense>
  );
}`,
      question:
        'The fast widget is ready long before the slow one, but nothing appears until the slow one arrives. Which change fixes the cause?',
      choices: [
        'Give each widget group its own Suspense boundary with its own fallback',
        'Remove the Suspense boundary so both widgets render at once',
        'Move the slow widget outside the page',
      ],
      answer: 0,
      why: 'One boundary shows one fallback for every child it wraps and waits for the slowest child. Separate boundaries let each group commit when its own data is ready, and the slow group keeps its own loading line.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain Suspense, lazy and the use hook. I understand components, props, state, rendering, the commit phase and promises.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a new promise created on every render, and one Suspense boundary for a whole page), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['async-order'],
  pitfalls: ['suspends-forever'],
  // Section a06 names order and hypothesis; they are filled in for the two Bad
  // variants.
  troubleshooting: {
    order:
      'Look first at what repeats: a request that starts again on every retry (counted by the demo message here, listed in the Network panel for a real request) points at a promise created during render, while data that is ready early but not shown points at a boundary that is waiting for something slower. Then read the Timeline in order: in the Good demo the ready widget group commits before the slow group, in the one-boundary Bad demo the whole grid commits after the slowest request, and in the promise-in-render Bad demo the render attempts repeat before the guard message.',
    hypothesis:
      'Hypothesis 1: the promise is created inside the component, so every retry starts new work. Test it by moving the request into a module-level cache keyed by the request (or by creating the promise outside render): the fallback should disappear once and the request count should stay at one. Hypothesis 2: the boundary is too high in the tree, so a slow child holds the whole group. Test it by giving each widget group its own Suspense boundary: the fast widget then commits while the slow one still shows its fallback.',
  },
};
