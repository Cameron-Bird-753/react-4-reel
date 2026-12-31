// Lesson i03: Data fetching patterns
// (docs/architecture/curriculum.md, Intermediate track;
// docs/architecture/lessons-m13-spec.md section i03). The demos live beside this
// file; the lesson text follows docs/architecture/lesson-spec.md sections 2, 5,
// 6, 10 and 11. One small cache serves every reader of a page, a failed attempt
// is retried with a growing wait, and loading, error and data each have a state.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { i03Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Three people in a shop want the same catalogue. If each one walks to the
        stockroom and asks, the stockroom does the same work three times; if one person
        fetches it and the others read over their shoulder, once is enough. A shop can
        also keep the latest catalogue on the counter, so a later question does not need
        a new trip at all. That is what a cache does: it keeps the answer so everyone can
        share it.
      </p>
      <p>
        Sometimes the stockroom is closed for a moment. A patient assistant waits a
        little and asks again, and waits a little longer each time, instead of sending
        someone running back and forth all afternoon. While the answer is on its way a
        note says &quot;still looking&quot;; if it never arrives, a note says &quot;could
        not get it&quot;; when it arrives, the counter has it. Those notes are the
        loading, error and data states.
      </p>
      <p>
        In React, three parts of a page can ask for the same data. The Good demo lets
        them share one request out of a small cache, retries a failed attempt with a
        growing wait, and always says which of the three states it is in. The Bad demos
        show three separate requests with three loading lines, and one failure that
        leaves an empty list with no message and no second try.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        Fetching data in an effect is the pattern the earlier lessons use: the effect
        calls the service, and the promise writes the result into state when it resolves.
        On its own that leaves three questions open. What happens when two components
        need the same page? What happens when a request fails? What is on screen while
        the request is pending?
      </p>
      <p>
        A <Term id="cache">cache</Term> answers the first question: a module-level map
        from a request key, here the path, to the promise that is already in flight. When
        a second reader asks for the same page, it receives the same promise instead of
        starting another request. That is <Term id="deduplication">deduplication</Term>:
        one request serves every reader that asks while it is pending. The cache entry is
        dropped after a failure, so a later load starts cleanly.
      </p>
      <p>
        A failed request is handled by a <Term id="retry">retry</Term>: the load sends
        the request again, up to a small fixed number of attempts.{' '}
        <Term id="backoff">Backoff</Term> means each retry waits longer than the one
        before it, so a struggling service is not hit with immediate retries. Between
        attempts the reader stays in its loading state; if every attempt fails it needs
        an error state; while data is present it shows the data state. All three are
        visible in the Good demo.
      </p>
      <p>
        A <Term id="fetching-library">fetching library</Term> packages exactly these
        pieces: a cache, de-duplication, retry and invalidation (knowing when a cached
        answer is stale), together with the loading and error states. The demo builds a
        small version of that list by hand. React 19&apos;s <code>use</code> plus
        Suspense (lesson a06) offers another way to read a promise during render, but the
        decisions about the cache, the retries and the states stay the same.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: one request per component</h3>
      <p>
        Select &quot;Bad: one request per component&quot;. The &quot;Requests&quot; line
        reaches 3 before any product appears, and three loading lines sit above the page.
        The parts fill in one after another: first the products, then the featured names,
        then the summary, because each part waits for its own answer.
      </p>
      <p>
        Why: each part runs its own effect and calls the service itself. Nothing is
        shared, so the same catalogue page leaves three times, a failure of one part is
        invisible to the others, and the page needs three separate loading and error
        states. In a real app the Network tab would show the same path in three rows for
        one visit; this demo's service is simulated, so no row appears there and the
        &quot;Requests&quot; line does the counting.
      </p>

      <h3>Bad: no retry, no error state</h3>
      <p>
        Select &quot;Bad: no retry, no error state&quot;. The one request fails, the
        catalogue says &quot;The catalogue is empty.&quot;, and no line says the load
        failed. &quot;Requests&quot; stays at 1: nothing tries again, and the page stays
        empty for as long as it is open.
      </p>
      <p>
        Why: the promise&apos;s <code>catch</code> drops the rejection, and the component
        keeps no status value. A failed request and a request that is still pending look
        exactly the same on screen, so there is no error to read and no reason to try the
        request again.
      </p>

      <h3>Good: one shared cache</h3>
      <p>
        The Good variant has one cache entry for the page. The three readers join it, so
        the &quot;Requests&quot; line stays at 1 while all three parts appear together. A
        load that fails once waits briefly and succeeds on the retry (&quot;Requests:
        2&quot;), and a load that keeps failing ends in a visible error after three
        attempts.
      </p>
    </div>
  );
}

export const i03Lesson: Lesson = {
  id: 'i03',
  track: 'intermediate',
  lab: 'shop',
  title: 'Data fetching patterns',
  plainGoal:
    'Load one page of data once and share it with every reader, retry a failed request after a growing wait, and show loading, error and data states instead of asking for the same page again and again.',
  variants: i03Variants,
  controls: ['mount', 'strict', 'slowNetwork'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Requests line and Network tab (duplicate requests)',
      steps: [
        'The service in this demo is simulated with a timer, so the Network panel shows no rows for it; count with the "Requests" line in the demo.',
        'The line reaches 3 in the fetch-per-component variant and stays at 1 for a successful load in the Good variant; "Fails once, then retries" ends at 2 and "Fails every time" at 3.',
        'In a real app, open the Network panel, clear it and reload: several rows for the same path that start together mean several parts each own a request.',
      ],
    },
    {
      tool: 'State & leaks tab',
      steps: [
        'Watch the State & leaks panel while the page loads: a pending request is listed as an alive "request" resource with the component that started it, and leaves the list when it is answered.',
        'Three alive requests for the same path in the fetch-per-component variant are three separate owners; the Good variant has one.',
        'The retry attempts of the Good variant are sent from a timer and are not listed there, so count them with the "Requests" line.',
      ],
    },
    {
      tool: 'Timeline (request starts)',
      steps: [
        'Select the fetch-per-component variant and read the Timeline from the mount lines down.',
        'Each part runs its effect and then starts its own request, so three request resources appear, one per component.',
        'In the Good variant the first reader starts the request and the other two read the same promise; only one request resource appears. Retries add no resource line; the "Requests" line counts them.',
      ],
    },
  ],
  versions: {
    same: 'Fetching from an effect, sharing one promise between readers, and retrying a failed request are the same in React 18 and 19. React 19 adds the use hook with Suspense (lesson a06) as another way to read a promise during render; the cache, retry and state decisions are unchanged, and react.dev\'s "Synchronizing with Effects" page describes the effect-based pattern for both versions.',
    source: 'https://react.dev/learn/synchronizing-with-effects#fetching-data',
  },
  review: [
    {
      snippet: `function Products() {
  const [items, setItems] = useState<Product[]>([]);
  useEffect(() => {
    fetch('/catalogue').then((r) => r.json()).then(setItems);
  }, []);
  return <List items={items} />;
}

function Summary({ items }: { items: Product[] }) {
  useEffect(() => {
    fetch('/catalogue').then((r) => r.json()).then(/* ... */);
  }, []);
  return <p>{items.length} products</p>;
}`,
      question: 'Both components need the same catalogue page. What does this code do when it mounts?',
      choices: [
        'It sends the same request twice, because each effect owns its own fetch and nothing shares it',
        'It sends one request, because two components cannot fetch in the same commit',
        'It sends two requests, but the browser returns the second one from the HTTP cache instantly',
      ],
      answer: 0,
      why: 'A module-level cache keyed by the request path would let the second reader join the first promise. Without it, each effect calls fetch itself, so one page costs two requests, two loading states and two chances to disagree.',
    },
    {
      snippet: `async function load(path: string) {
  return fetch(path).then((response) => response.json());
}

function usePage(path: string) {
  const [page, setPage] = useState<Page | null>(null);
  useEffect(() => {
    load(path).then(setPage);
  }, [path]);
  return page;
}

// The caller renders <p>{page?.title}</p> and nothing else.`,
      question: 'The network is briefly down when the page mounts. What does the learner see, and what is missing?',
      choices: [
        'Nothing: the promise rejects unhandled, there is no retry, no error state and no loading state',
        'A built-in error message from React, because the unhandled rejection is shown on screen',
        'A retry after one second, because useEffect repeats the effect until it succeeds',
      ],
      answer: 0,
      why: 'The effect starts one request with no catch, no retry and no status value. When it fails, the rejection is dropped and page stays null, so the screen never explains the failure. A retry loop with backoff plus loading and error states is the fix.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain data fetching patterns: a cache shared by several readers, de-duplicating the same request, retrying with backoff, and showing loading, error and data states. I understand function components, props, useState, useEffect, the dependency array and promises.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (one request per component, and a request with no retry or error state), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['async-order'],
  pitfalls: ['same-request-many-times'],
  // The section names the describe, order and prevent steps.
  troubleshooting: {
    describe:
      'Describe: expected one shared load and a clear state; actual, in the fetch-per-component variant, the "Requests" line reaches 3 and three loading lines appear before the parts fill in one by one. In the no-retry variant the list is empty and no line explains why.',
    order:
      'Order: mount the demo and read the Timeline. In the fetch-per-component variant each component runs its effect and then starts a request, so three request resources start together and stop at different times. In the Good variant the first reader starts one request and the other two join the same promise; retries add no new resource line, the "Requests" line counts them.',
    prevent:
      'Prevent: give the request one shared owner (a cache module keyed by the path) and let every reader join its promise; keep loading, error and data as separate states; retry with backoff and drop a failed cache entry. A test that counts requests for one page (the i03 demo tests do) fails before three readers can each send one.',
  },
};
