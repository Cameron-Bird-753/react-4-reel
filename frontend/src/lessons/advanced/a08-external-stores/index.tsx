// Lesson a08: External stores and useSyncExternalStore (docs/architecture/
// lessons-m16-spec.md section 0 and section a08, docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11, docs/architecture/curriculum.md
// "Ownership" and the advanced-track "external stores" line). The demos live
// beside this file. The Good demo reads one tiny metrics store from both
// widgets with useSyncExternalStore, so a commit never shows two numbers. The
// first Bad demo copies the store into each widget's own state in an effect
// and tears a commit during a burst; the second returns a new object from
// getSnapshot, so React warns and re-renders until the demo guard stops it.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a08Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Picture a busy ops room with one big board that shows today&apos;s jobs
        per minute. Several people watch it, each with a small screen on their
        desk. If every desk keeps its own handwritten copy, the copies are
        updated by different people at different moments. When the board changes
        quickly, one desk may already show 13 while the next still shows 12, in
        the very same frame. The room is telling two different truths about one
        number. That is the problem this lesson calls tearing.
      </p>
      <p>
        The fix is not to make the copies faster. It is to stop keeping copies:
        every desk reads the one board at the same moment. React offers a way to
        read something that lives outside React &mdash; a live feed, a browser
        API, a small store of your own &mdash; so that every component that
        reads it sees the same value in the same painted frame. The Good demo
        shows two widgets on one store: press the burst button and both numbers
        move together.
      </p>
      <p>
        There is a second trap. Imagine the board&apos;s reader hands you a
        freshly written note every time you ask &quot;what does the board
        say?&quot;, even when nothing has changed. You can never tell whether
        the board changed, so you keep asking, and asking, and asking. A store
        that builds a new answer object on every read does exactly that to
        React, which is the second Bad demo.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        An <Term id="external-store">external store</Term> is state that lives
        outside React and can tell React when it changes: a WebSocket feed, a
        browser API, an analytics buffer, or a small module of your own. The
        store exposes two functions. <Term id="subscribe">subscribe</Term> takes
        a listener and returns the function that removes it, the same cleanup
        shape as an effect. The <Term id="snapshot-function">snapshot function</Term>{' '}
        (<code>getSnapshot</code>) returns the current value. React calls the
        snapshot function at least once while rendering and once more before it
        commits.
      </p>
      <p>
        <code>useSyncExternalStore(subscribe, getSnapshot)</code> connects a
        component to the store. It subscribes in an effect, reads the snapshot
        during render, and after the render it checks the snapshot again. If the
        store changed in between, React throws the render away and does it again
        against the newer value, so the committed UI is always one consistent
        version of the store. That check is what prevents{' '}
        <Term id="tearing">tearing</Term>: two components of one commit showing
        two different versions of the same store. The Good demo passes the same{' '}
        <code>subscribe</code> and <code>getSnapshot</code> to both widgets, so
        both read one version per commit.
      </p>
      <p>
        The snapshot function must return the same value, compared with{' '}
        <code>Object.is</code>, until the store actually changes. Returning a
        fresh object on every call tells React &quot;changed&quot; every time:
        it warns in the Console (&quot;The result of getSnapshot should be
        cached to avoid an infinite loop&quot;) and re-renders over and over,
        until React gives up with &quot;Maximum update depth exceeded&quot;. A
        store keeps one snapshot object and replaces it only when the value
        moves; the second Bad demo skips that rule and the guard in the demo
        stops the loop after 50 checks.
      </p>
      <p>
        Both Bad demos remove the guarantee. The effect-copy demo subscribes,
        then copies <code>getSnapshot().jobsPerMinute</code> into the
        widget&apos;s own state in an effect. The subscription is set up in an effect
        and writes a second copy of the number; two widgets whose copies land
        at different moments commit with different numbers. In this demo the
        south widget&apos;s copy waits 80 ms; two copies written in the same
        tick would be batched into one commit and would agree. React has no idea
        those two state values belong to the same store, and it never re-checks
        them against it. Reading the store with <code>useSyncExternalStore</code>{' '}
        instead keeps both widgets on the value React has just checked.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: each widget keeps its own copy</h3>
      <p>
        Select the Bad &quot;every widget keeps its own copy&quot; variant and
        press &quot;Send a burst of metric updates&quot;. The commit log shows a
        line such as &quot;14 / 13 - two widgets disagree&quot;: in one commit
        the north widget already shows the new number while the slow south
        widget still shows the old one. A moment later both catch up, so the
        page briefly told you two different truths. In React DevTools, each
        widget&apos;s hooks show its own <code>jobsPerMinute</code> state
        instead of the store.
      </p>
      <p>
        Why: each widget subscribes in an effect and writes what it hears into
        its own state. The two copies are updated separately (the south one
        80 ms later), so a commit can contain a new value from one widget and
        an old value from the other. Nothing compares the two
        copies with the store at commit time, so the disagreement is never
        corrected before it is painted.
      </p>

      <h3>Bad: a snapshot that is a new object every time</h3>
      <p>
        Select the Bad &quot;a snapshot that is a new object every time&quot;
        variant. The Console shows the warning &quot;The result of
        getSnapshot should be cached to avoid an infinite loop&quot;, the demo
        keeps re-rendering, and then the guard line appears: &quot;Stopped after
        50 snapshot checks&quot;. Without the guard the page would never settle
        and would eventually hit React&apos;s update-depth limit.
      </p>
      <p>
        Why: <code>getSnapshot</code> returns a brand-new object on every call.
        React compares the value it read during the render with the value it
        reads before committing, using <code>Object.is</code>; a new object is
        always &quot;changed&quot;, so React renders again, reads another new
        object, and repeats. The fix is to keep one snapshot object in the store
        and replace it only when the stored value really moves.
      </p>
    </div>
  );
}

export const a08Lesson: Lesson = {
  id: 'a08',
  track: 'advanced',
  lab: 'dashboard',
  title: 'External stores and useSyncExternalStore',
  plainGoal:
    'Read one live metrics store from several dashboard widgets with useSyncExternalStore, then see how per-widget copies tear a commit during a burst and how a new object on every getSnapshot call re-renders over and over.',
  variants: a08Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline',
      steps: [
        'In the Good variant press "Send a burst of metric updates" and read the commit lines: every commit renders both widgets, and both show the same number in that commit.',
        'In the Bad "every widget keeps its own copy" variant do the same: look for a commit whose two widgets show different numbers, and for the extra commit that follows when the slow copy lands.',
        'In the Bad "a snapshot that is a new object every time" variant the Timeline fills with render and commit lines from one component; the guard line ends the run after 50 checks.',
      ],
    },
    {
      tool: 'Console: the getSnapshot warning',
      steps: [
        'Open the Console before selecting the Bad "a snapshot that is a new object every time" variant.',
        'Read the warning "The result of getSnapshot should be cached to avoid an infinite loop". It names the exact rule the store breaks.',
        'Compare with the Good variant: no warning, because getSnapshot returns the same object between updates.',
      ],
    },
    {
      tool: 'React DevTools (hooks)',
      steps: [
        'Select a widget in the Good variant: its hooks show the external-store subscription and no local copy of the number.',
        'Select a widget in the Bad "every widget keeps its own copy" variant: it has its own jobsPerMinute state, and the State tab shows that value changing later than the store.',
        'Watch which component re-renders when the store changes: in the Good variant both widgets re-render from the same checked snapshot; in the copy variant each one re-renders from its own state.',
      ],
    },
  ],
  versions: {
    same: 'useSyncExternalStore has been available since React 18 and behaves the same way in React 19: it subscribes to an external store, reads the snapshot during render, and checks it again before committing so the committed UI shows one version of the store. The snapshot function must return the same object with Object.is until the store changes; a new object on every call makes React warn and re-render in both versions.',
    source: 'https://react.dev/reference/react/useSyncExternalStore',
  },
  review: [
    {
      snippet: `const store = {
  getSnapshot: () => ({ jobsPerMinute: 12 }),
  subscribe: () => () => {},
};

function Widget() {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);
  return <p>Jobs per minute: {snapshot.jobsPerMinute}</p>;
}`,
      question:
        'The store never changes, yet the widget re-renders until React stops it with "Maximum update depth exceeded". What is the cause?',
      choices: [
        'getSnapshot returns a new object on every call, so React sees a change every time',
        'subscribe returns an unsubscribe function instead of a listener',
        'useSyncExternalStore may only be used once per application',
      ],
      answer: 0,
      why: 'React compares the snapshot it read during the render with the one it reads before committing using Object.is. Two calls to this getSnapshot return two different objects, so every check looks like a change and React renders again. Keeping one snapshot object in the store fixes it.',
    },
    {
      snippet: `function Widget({ store, copyDelayMs }: { store: MetricsStore; copyDelayMs: number }) {
  const [jobsPerMinute, setJobsPerMinute] = useState(
    store.getSnapshot().jobsPerMinute,
  );

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      const next = store.getSnapshot().jobsPerMinute;
      setTimeout(() => setJobsPerMinute(next), copyDelayMs);
    });
    return unsubscribe;
  }, [store, copyDelayMs]);

  return <p>Jobs per minute: {jobsPerMinute}</p>;
}`,
      question:
        'Two widgets with this code and different delays show different numbers for a moment during a fast burst. Which change addresses the cause?',
      choices: [
        'Read the store with useSyncExternalStore instead of copying it into state in an effect',
        'Move the subscription into the render body so it starts sooner',
        'Wrap the setState call in startTransition so both updates land together',
      ],
      answer: 0,
      why: 'Each widget keeps a second copy of the value and writes it at its own moment; React has no reason to compare the two copies with the store. useSyncExternalStore reads the store during render and re-checks it before committing, which keeps every widget on one version of the store per commit.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain external stores and useSyncExternalStore, including tearing. I understand components, props, state, effects, subscriptions and the commit phase.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (copying the store into state in an effect, and a getSnapshot that returns a new object on every call), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership'],
  pitfalls: ['widgets-disagree-mid-update'],
  // Section a08 names order and hypothesis; they are filled in for the
  // effect-copy bug and the new-object snapshot bug.
  troubleshooting: {
    order:
      'Run the burst in the Bad "every widget keeps its own copy" variant and read the commit log and the Timeline in order: the store update, then one widget\'s state copy, then a commit with an old number beside a new one, then the second widget\'s copy, then a commit where both agree. That order says the copies, not the store, decide what each widget shows. In the Good variant every commit line already holds one number, so the widgets read the store at commit time. In the snapshot variant, count the render lines after one mount: getSnapshot is called once per render and once per check, and the number keeps growing until the guard.',
    hypothesis:
      'Hypothesis: the two widgets own separate copies of one store value, so nothing keeps them on the same version at commit time. Replace the copies with useSyncExternalStore(store.subscribe, store.getSnapshot), press the burst again, and every commit shows one number. For the snapshot variant the hypothesis is that getSnapshot returns a new object each call; return one cached snapshot object between store changes and the warning and the endless renders stop.',
  },
};
