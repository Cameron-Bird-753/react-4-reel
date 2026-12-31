// Lesson a11: StrictMode deep dive and 18 -> 19 migration traps
// (docs/architecture/lessons-m16-spec.md section 0 and section a11,
// docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11,
// docs/architecture/curriculum.md the advanced "StrictMode deep dive and
// 18 -> 19 migration traps" line and the "Effects synchronise with the outside
// world" mental model). The demos live beside this file. The Good demo makes
// the analytics effect idempotent with a stable event id and a cleanup, so
// StrictMode's development double run records one event. The first Bad demo
// sends on every setup with no dedupe, so the log holds two sends. The second
// Bad demo holds React 18 code React 19 removed (legacy root API, string refs)
// and runs defaultProps live, where React 19 ignores it for function
// components.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a11Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A fire drill is meant to be awkward on purpose. The alarm rings, the
        team walks out, the alarm rings again, and everyone walks out again, so
        that when the real alarm comes the plan has already been tested twice.
        StrictMode is the development version of that drill. It runs a
        component&apos;s setup twice, on purpose, to show which code survives a
        second run and which code quietly does the same job twice.
      </p>
      <p>
        Sending an analytics event is like writing your name in the guest book
        when you arrive. If the plan says &quot;write your name&quot;, the
        drill writes it twice and the guest book shows you twice. The Good
        version gives the visit a name tag with an id on it and says &quot;write
        this visit down only if that id is not already in the book&quot;. The
        alarm can ring as often as it likes; the visit appears once. At the end
        of the drill the plan also takes its own equipment away, so the next
        run starts clean.
      </p>
      <p>
        Moving to a new version of React is like moving to a building with new
        locks. The old front-door key still hung on the wall in React 18, with a
        small warning printed next to it. In React 19 the old lock is gone: the
        key turns and nothing opens, or the door simply stays shut. The
        migration checklist is the walk around the building with every old key
        and every new one, trying each lock before moving day.
      </p>
      <p>
        Three old habits are on that walk. Starting the app with{' '}
        <code>ReactDOM.render</code> is the old front door. Naming an element
        with a string ref is the old coat-check ticket. Telling a function
        component &quot;if nobody passes this prop, use this text&quot; with{' '}
        <code>defaultProps</code> is the old instruction sheet: React 19 walks
        past it, so the fallback text goes missing. Each one has a new lock and
        a new key, and the checklist names both.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="strict-mode">StrictMode</Term> is a development-only wrapper.
        It double-invokes render and runs each effect&apos;s setup, then its
        cleanup, then the setup again; React 19 also attaches, detaches and
        re-attaches each ref callback on mount. Production builds run
        everything once.
        That is not a bug to suppress: the second run is a detector for code
        that is not <Term id="idempotent">idempotent</Term>, where doing the same
        operation twice has a different result from doing it once. An analytics
        effect that sends an event on every setup sends twice; a subscription
        without cleanup leaves the first subscription standing. The fix is to
        make the effect survive a repeat: give each real-world event a stable id
        and drop a duplicate, and return a cleanup that removes whatever setup
        added.
      </p>
      <p>
        Idempotency needs a key that stays the same across the repeated run. A
        page view can carry the id <code>dashboard-opened</code>, or an id made
        once per visit and kept in a ref. A fresh id generated inside the effect
        on every run defeats the check: the analytics service sees two different
        events and keeps both. The same care applies to the cleanup: React runs
        it before the next setup and on unmount, so the component that starts a
        listener, timer or subscription also stops it.
      </p>
      <p>
        A <Term id="migration">migration</Term> to React 19 is not only a
        version bump. React 18.3 added warnings for the APIs that React 19
        removes, and React 19 removes or ignores them. The{' '}
        <Term id="legacy-root-api">legacy root API</Term>{' '}
        <code>ReactDOM.render</code> is gone in favour of{' '}
        <code>createRoot</code> from <code>react-dom/client</code>;{' '}
        <code>ReactDOM.hydrate</code> becomes <code>hydrateRoot</code>;{' '}
        <code>unmountComponentAtNode</code> becomes <code>root.unmount()</code>;
        and <code>ReactDOM.findDOMNode</code> becomes a DOM ref. String refs are
        removed, so a class component uses a ref callback or an object ref.
        React 19 also ignores <code>propTypes</code> on every component and{' '}
        <code>defaultProps</code> on function components: a default parameter
        replaces <code>defaultProps</code>, and TypeScript replaces{' '}
        <code>propTypes</code>. Class components keep{' '}
        <code>defaultProps</code>, because there is no ES6 alternative for a
        class. The upgrade guide on react.dev lists each removal with its
        replacement.
      </p>
      <p>
        In the Good demo the effect runs twice with StrictMode on, but the
        counters show two setups, two attempts and one recorded event, and the
        cleanup leaves one visibility listener. In the first Bad demo the same
        double run sends two events, because nothing compares the event id. In
        the second Bad demo the removed calls are shown as text and{' '}
        <code>defaultProps</code> runs for real: the card has no fallback owner,
        because React 19 ignores that instruction on a function component.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: an analytics effect that is not idempotent</h3>
      <p>
        Select the Bad &quot;an analytics effect that is not idempotent&quot;
        variant with StrictMode on. The counters read &quot;Effect setups:
        2&quot; and &quot;Analytics events sent: 2&quot;, and the analytics log
        lists two sends of the same page view. In the Timeline the mount shows
        the effect run twice, the second line marked as a development re-run;
        there is no cleanup line between them, because this effect returns no
        cleanup. Turn StrictMode off and the counters read one setup
        and one send: the bug is still there, it is only hidden again.
      </p>
      <p>
        Why: the effect sends on every setup and keeps no record of what it
        already sent. In development StrictMode runs the setup twice, so a real
        analytics service receives the page view twice. In production the effect
        runs once per mount, so the doubled count shows only in development. A
        remount sends again in both builds. An idempotent effect compares a
        stable event id before it sends, and a cleanup takes down what setup
        started. The Good demo keeps its ids in a ref, which lasts only as long
        as the component: to count a page view once across remounts, the record
        has to live outside it, for example in the analytics service. (react.dev
        notes that a doubled send seen only in development can also be left
        alone.)
      </p>

      <h3>Bad: React 18 code under React 19</h3>
      <p>
        Select the Bad &quot;React 18 code under React 19&quot; variant. The
        snippets for <code>ReactDOM.render</code> and string refs are text, not
        live code, because React 19 would throw as soon as the page tried to run
        them: the legacy root function no longer exists and a string ref is
        rejected. The <code>defaultProps</code> part does run, and the card
        reads &quot;Card owner: (missing)&quot;: the fallback the component sets
        is ignored, so a prop that React 18 filled in is now{' '}
        <code>undefined</code>.
      </p>
      <p>
        Why: React 19 removed the deprecated root API, string refs and the other
        APIs in the upgrade guide, and it ignores <code>propTypes</code> on every component and{' '}
        <code>defaultProps</code> on function components. React 18.3 printed
        warnings for these calls; React 19 simply removes or skips them, so an
        upgraded app fails where the old call runs and silently loses a fallback
        where the old instruction used to apply. The replacement is{' '}
        <code>createRoot</code> for the root, a ref callback or object ref for
        the element, a default parameter for the fallback, and TypeScript for
        the prop checks.
      </p>
    </div>
  );
}

export const a11Lesson: Lesson = {
  id: 'a11',
  track: 'advanced',
  lab: 'dashboard',
  title: 'StrictMode deep dive and 18 -> 19 migration traps',
  plainGoal:
    'Make an analytics effect idempotent so StrictMode can run it twice in development without sending the same event twice, and replace the React 18 APIs that React 19 removed or ignores with their React 19 replacements.',
  variants: a11Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'StrictMode on/off',
      steps: [
        'In the Good variant, note the counters with StrictMode on: two setups, two attempts, one recorded event and one visibility listener. Toggle StrictMode off: one setup and one attempt, still one event.',
        'In the Bad "an analytics effect that is not idempotent" variant, count the log lines with StrictMode on: two sends of one page view. Toggle StrictMode off: one send. The difference tells you the effect is not idempotent, not that StrictMode is wrong.',
        'Keep StrictMode on while you fix the effect. Turning it off hides the bug; Production builds run the effect once per mount, so this doubled count only shows in development.',
      ],
    },
    {
      tool: 'Timeline (dev-only re-run lines)',
      steps: [
        'In the Good variant open the Timeline tab after the demo mounts with StrictMode on: the effect setup, cleanup and setup again appear in order, and the lesson engine marks the repeated cleanup and run as development-only.',
        'Compare the two variants: the Good demo records one event after the re-run, while the Bad demo records a second send on the repeated setup.',
        'Unmount the demo and watch the cleanup line: the Good cleanup removes its listener, the Bad variant has no cleanup line to show.',
      ],
    },
    {
      tool: 'Console (deprecation warnings)',
      steps: [
        'In a React 18 app, ReactDOM.render and defaultProps on a function component print deprecation warnings in the Console; React 18.3 adds more of them before the upgrade.',
        'After upgrading to React 19 the warnings disappear, and the call is not fixed: the removed function throws where it runs, and the ignored defaultProps quietly leaves a prop undefined. A clean Console is not proof that the migration is done.',
        'Search the code base for the names in the migration checklist (ReactDOM.render, hydrate, unmountComponentAtNode, findDOMNode, string refs, defaultProps, propTypes) instead of waiting for a warning.',
      ],
    },
  ],
  versions: {
    same: 'StrictMode still double-invokes render and runs effect setup, cleanup and setup again in development in React 18 and React 19; production builds run each once. The effect you write has to survive that repeat in both versions, which is why an idempotent effect with a stable id and a cleanup is the fix rather than a StrictMode setting.',
    changed: {
      r18: 'ReactDOM.render still mounted an app, with a deprecation warning; ReactDOM.hydrate, unmountComponentAtNode and findDOMNode worked with warnings; string refs worked in class components; defaultProps on a function component filled in missing props; propTypes checks ran.',
      r19: 'ReactDOM.render and ReactDOM.hydrate are removed in favour of createRoot and hydrateRoot; unmountComponentAtNode becomes root.unmount(); findDOMNode becomes a DOM ref; string refs are removed; propTypes on every component and defaultProps on function components are silently ignored (class components keep defaultProps). StrictMode also double-invokes ref callbacks on mount.',
      note: 'The removals are why a migration needs a checklist, not only a version bump: a clean Console after the upgrade can mean the removed call throws only where it runs, and an ignored fallback leaves a prop undefined without a warning.',
    },
    newIn19: true,
    source: 'https://react.dev/blog/2024/04/25/react-19-upgrade-guide',
  },
  review: [
    {
      snippet: `import { useEffect } from 'react';

function Analytics() {
  useEffect(() => {
    sendEvent({ id: crypto.randomUUID(), name: 'dashboard-opened' });
  }, []);
  return <p>Dashboard</p>;
}`,
      question:
        'In development the analytics log shows two events, even though the effect has an empty dependency array. What is the cause?',
      choices: [
        'StrictMode runs the effect twice and the event id is built again on each run, so the two sends look like different events',
        'The empty dependency array makes the effect run on every render',
        'crypto.randomUUID is not available in development builds',
      ],
      answer: 0,
      why: 'StrictMode runs setup, cleanup and setup again in development. A fresh id inside the effect makes each run a new event, so any dedupe by id is defeated. Create the id once per visit (a ref, or a fixed page-view id), send only when the id is new, and return a cleanup for anything the effect started.',
    },
    {
      snippet: `type CardProps = { owner?: string };

function OwnerCard({ owner }: CardProps) {
  return <p>Card owner: {owner}</p>;
}
OwnerCard.defaultProps = { owner: 'QA Engineer' };`,
      question:
        'After the upgrade to React 19 the card reads "Card owner:" with nothing after it. What is the correct fix?',
      choices: [
        'Use a default parameter: function OwnerCard({ owner = \'QA Engineer\' }: CardProps)',
        'Wrap OwnerCard in memo so React reads defaultProps again',
        'Move the defaultProps assignment below the component export',
      ],
      answer: 0,
      why: 'React 19 ignores defaultProps on function components, so the fallback is never applied and owner is undefined. A default parameter in the destructuring is the replacement the upgrade guide names. Class components keep defaultProps; a function component does not.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain StrictMode's development double run and the React 18 to 19 migration traps. I understand components, props, state, effects, dependency arrays, cleanup and the difference between render and commit.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a non-idempotent analytics effect under StrictMode, and React 18 code that uses defaultProps or ReactDOM.render after the upgrade), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['effects-sync'],
  pitfalls: [
    'analytics-sent-twice',
    'effects-run-twice-after-upgrade',
    'render-is-not-a-function',
    'proptypes-defaultprops-ignored',
  ],
  // Section a11 names describe and prevent; they are filled in for the double
  // send and for the removed / ignored React 18 APIs.
  troubleshooting: {
    describe:
      'Write down the expected and actual numbers before touching code: the page view should be recorded once, but the analytics log holds two entries, and both appear only with StrictMode on in development. Note the exact steps: open the dashboard, count the sends, toggle StrictMode off, count again. If the second count is one, the effect is being run twice rather than the event being sent twice for a real reason. For the migration, write down which call fails and where: a render error at startup points at the legacy root call, a rejected ref points at a string ref, and a missing fallback points at defaultProps on a function component.',
    prevent:
      'Make every effect survive a repeat run: give each real-world event a stable id, record or dedupe it once, and return a cleanup that removes listeners, timers and subscriptions. Keep StrictMode on in development and test with it on, because a test that mounts without StrictMode never sees the double run. For the migration, work through the React 19 upgrade guide as a checklist, run the codemods, replace ReactDOM.render with createRoot, string refs with ref callbacks or object refs, defaultProps on function components with default parameters, and propTypes with TypeScript; then search the code base for the removed names again.',
  },
};
