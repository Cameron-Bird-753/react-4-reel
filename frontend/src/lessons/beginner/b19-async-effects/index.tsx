// Lesson b19: Async in effects: out-of-order responses (docs/architecture/
// lessons-m7-spec.md section b19 and section 0). The demos live beside this
// file; the lesson text follows docs/architecture/lesson-spec.md sections 2,
// 5, 6 and 11. The Good searches either raise an ignore flag in the effect
// cleanup or abort the request with an AbortController; the Bad searches drop
// every one of those guards.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b19Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Two letters posted on different days can arrive in any order. The one sent on
        Monday may sit in a sorting office while the one sent on Tuesday arrives first,
        and the post does not promise to keep the order the letters were written in.
      </p>
      <p>
        The search box in this lesson works like that post. From the third letter on, every
        letter you type sends a request, and each request takes its own time. A request for <code>sho</code> can
        come back after the request for <code>shoe</code>. If the screen shows every
        answer as it arrives, the older answer lands last and the list no longer matches
        the word in the box.
      </p>
      <p>
        There is a second difference from lesson b04: the search box now sits inside a
        component, and that component can leave the room. If you switch lessons or
        unmount the demo while a request is still on its way, the answer arrives to a
        component that is no longer on the page. Code that writes the answer into state
        anyway is writing to nobody.
      </p>
      <p>
        The Good versions keep a small note for each answer: the older answer is either
        ignored or stopped before it arrives. The Bad versions skip that note, or skip
        the loading and error lines, and the panels show what goes wrong.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The search uses an <Term id="effect">effect</Term> whose{' '}
        <Term id="dependency-array">dependency array</Term> contains the query. When the
        query changes, the commit is followed by the previous effect&apos;s{' '}
        <Term id="cleanup">cleanup</Term> and then by the new effect, which sends the next
        request. The answers do not follow that order: each request finishes after its own
        delay, so the older answer can arrive last. That is a{' '}
        <Term id="race-condition">race condition</Term>, and an answer that a newer query
        has already replaced is a <Term id="stale-response">stale response</Term>.
      </p>
      <p>
        The first Good version gives every effect run a local <code>ignore</code> flag and
        sets it in the cleanup. The <Term id="promise">promise</Term> checks the flag
        before it calls a setter, so a response from a superseded run does nothing. The
        second Good version uses an <Term id="abort-controller">AbortController</Term>:
        the cleanup calls <code>abort()</code>, the request rejects with an
        <code>AbortError</code>, and the catch recognises that error and returns.
      </p>
      <p>
        Both versions also keep a status value for the screen. The{' '}
        <Term id="loading-state">loading state</Term> is shown while the request is
        pending, and the <Term id="error-state">error state</Term> is shown when the
        promise rejects for any other reason. Without those two states the list can be
        empty with no explanation, which is exactly what the second Bad version does.
      </p>
      <p>
        The third Bad version has no cleanup at all, so the response still calls a setter
        after <Term id="unmount">unmount</Term>. React ignores the update, but the request
        was never owned to its end: the State &amp; leaks panel lists it as a leak until
        it finishes, and the Timeline shows a setState line after the unmount line.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: last response wins</h3>
      <p>
        Select the Bad &quot;last response wins&quot; variant, set Delays to &quot;First
        request slower&quot; and type <code>shoe</code> without pausing. The search
        starts at three letters, so this sends a request for <code>sho</code> and then
        one for <code>shoe</code> (press Reset before you try again). The list shows
        the shoe results first. About half a second later the sho results replace
        them, while the search box still says <code>shoe</code> and the line above the
        list still says &quot;Results for shoe&quot;.
      </p>
      <p>
        Why: the effect has no ignore flag and no abort, so both answers call{' '}
        <code>setItems</code>. The older request finishes last, so its answer is the last
        writer. The Timeline shows the setState lines for both answers, and the last ones
        carry the data of the earlier query.
      </p>

      <h3>Bad: no loading or error state</h3>
      <p>
        Tick &quot;Fail the request&quot; and type <code>shoe</code>. Nothing says the
        search is loading, and after the request fails the list stays empty: there is no
        line that says the search failed, and nothing suggests what to try next.
      </p>
      <p>
        Why: the effect keeps no status value. The promise&apos;s <code>then</code> writes
        the items and the <code>catch</code> throws the rejection away, so a failed
        request and a request that has not answered yet look exactly the same on screen.
      </p>

      <h3>Bad: set state after unmount</h3>
      <p>
        Set Delays to &quot;First request slower&quot;, type <code>shoe</code> and click
        Unmount before the answer arrives. The request finishes later and the Timeline
        shows a setState line after the unmount line; the State &amp; leaks panel keeps the
        request alive as a leak until it resolves.
      </p>
      <p>
        Why: the effect returns no cleanup, so nothing aborts the request and nothing marks
        its answer as unwanted. The response calls <code>setItems</code> and{' '}
        <code>setStatus</code> on a component that is gone.
      </p>
    </div>
  );
}

export const b19Lesson: Lesson = {
  id: 'b19',
  track: 'beginner',
  lab: 'shop',
  title: 'Async in effects: out-of-order responses',
  plainGoal:
    'Search a made-up shop, watch a slow older answer land last, then drop it with an ignore flag and stop it with an AbortController.',
  variants: b19Variants,
  controls: ['mount', 'strict', 'slowNetwork'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Network (browser DevTools)',
      steps: [
        'This demo simulates its requests with a timer, so the Network tab lists nothing for them. In a real app, open the browser DevTools Network tab and throttle the connection so the answers are slow.',
        'Type two queries quickly and read the request list: each request carries the word the box held when it was sent.',
        'Compare when each one finishes: if the older request finishes after the newer one, its answer is stale.',
      ],
    },
    {
      tool: 'The slow-network slider (this lab)',
      steps: [
        'Set Delays to "Random" and drag the Slow network slider to the right; the slider adds its wait to every request, and the fixed modes add their own wait on top of it.',
        'Repeat a search and watch the order in the Timeline: the slider adds the same wait to every request, so it gives you more time (for example to click Unmount) but does not by itself change which answer arrives first.',
        'Set the slider back to 0 ms when you want the fixed modes to be the only delay.',
      ],
    },
    {
      tool: 'Timeline: response order (with Pause)',
      steps: [
        'Press Reset, set Delays to "First request slower", clear the Timeline, turn on Pause, then type "shoe" without pausing: it sends a request for "sho" and one for "shoe".',
        'Reveal the events one at a time: each effect run starts a request resource, and each answer that is allowed to write state adds a setState line.',
        'In the Bad variant the setState for the older query comes last; in the Good variants there is no setState after the newer answer, and the abort variant adds a resource-stop line when the cleanup aborts.',
      ],
    },
    {
      tool: 'State & leaks (the Leaks tab)',
      steps: [
        'Select the Bad "set state after unmount" variant, set "First request slower", type a query of three letters or more and click Unmount while the request is pending.',
        'Read the Alive resources list: the request still says it is owned by the unmounted component, so it is shown as a leak.',
        'In the Good abort variant the same steps show the request stopping at Unmount, before it can resolve.',
      ],
    },
  ],
  versions: {
    same: 'Fetching in an effect and cleaning it up work the same in React 18 and 19: the cleanup runs before the next run and on unmount, and a response that arrives later can still call a setter unless the code ignores it or aborts the request. React 19 adds a different model for reading data during render: `use` with Suspense, where a component suspends on a promise; lesson a06 covers it and the effect pattern of this lesson is still the usual one for a search box.',
    source: [
      'https://react.dev/learn/synchronizing-with-effects#fetching-data',
      'https://react.dev/learn/you-might-not-need-an-effect#fetching-data',
    ],
  },
  review: [
    {
      snippet: `useEffect(() => {
  let ignore = false;
  fakeApi(\`/search/\${query}\`).then((data) => {
    if (!ignore) setResults(data);
  });
  return () => {
    ignore = false;
  };
}, [query]);`,
      question:
        'With "First request slower", the older response still overwrites the newer one. Why does the flag not help?',
      choices: [
        'The cleanup sets the flag to false instead of true, so the old answer is still allowed to write',
        'fakeApi always resolves in the order the requests were sent',
        'The effect needs an empty dependency array to run once',
      ],
      answer: 0,
      why: 'The cleanup is the one place that can tell the old run its answer is no longer wanted, and it clears the flag. Setting ignore = true in the cleanup makes the late answer do nothing.',
    },
    {
      snippet: `const controller = useRef(new AbortController());

useEffect(() => {
  fakeApi(\`/search/\${query}\`, { signal: controller.current.signal })
    .then((data) => setResults(data));
  return () => controller.current.abort();
}, [query]);`,
      question: 'After the first query change, no search ever fills the list again. Why?',
      choices: [
        'The same controller is reused for every run, so the first cleanup aborts it for good',
        'An AbortController cannot be used inside an effect',
        'fakeApi ignores the signal when the query is short',
      ],
      answer: 0,
      why: 'An AbortController is single-use: once aborted, its signal stays aborted and every later request rejects immediately. Each effect run needs a new controller, and its cleanup aborts that one.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain fetching inside an effect and out-of-order responses to me. I understand effects, dependency arrays, cleanup, promises and async/await.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['async-order', 'effects-sync'],
  pitfalls: [
    'old-results-appear',
    'late-update-after-unmount',
    'spinner-never-stops',
    'same-request-many-times',
    'await-in-useeffect',
    'data-flashes-then-disappears',
  ],
  troubleshooting: {
    order:
      'Timeline: the effect run for the first query starts request "sho"; the next effect run adds the cleanup and starts request "shoe". The responses arrive in delay order, not send order, and each allowed answer adds a setState line.',
    hypothesis:
      'If the results do not match the word in the search box, check whether every response is allowed to write state. Give each effect run an ignore flag set in its cleanup, or abort its request, then repeat the same two queries and watch the Timeline.',
    prevent:
      'Keep loading and error states for every request, and a test with fixed delays that types two queries in order and asserts the latest results survive. In the effect, either check an ignore flag before the setters or abort with an AbortController in the cleanup.',
  },
};
