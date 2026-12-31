// Lesson b04: asynchronous JavaScript and response order
// (docs/architecture/curriculum.md, beginner track, no lab;
// docs/architecture/lesson-spec.md sections 2 and 5). The demos live beside
// this file; `variants.ts` collects them so the "Old search results appear"
// Field Guide entry shows the same Good and Bad code.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b04Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Two letters posted on different days can arrive in any order. The one sent on
        Monday may sit in a sorting office while the one sent on Tuesday arrives first.
        The post does not promise to keep the order the letters were written in.
      </p>
      <p>
        Requests over a network are the same. When some code asks a service for an answer,
        the answer arrives later, and each request takes its own time. A request sent
        first can come back last. Code that assumes &quot;sent first = arrives
        first&quot; can then show the wrong answer. With Random delays, this demo&apos;s Bad
        version does so about half the time.
      </p>
      <p>
        The demo sends two requests right after each other: one for red, one for blue. The
        button picks red first and blue second, so the screen shows &quot;You picked:
        blue&quot;. The little log writes down when each request was sent and when its
        answer arrived, counted in milliseconds from the click. Use the Delays select to
        make the first or the second request slower and watch the log order change.
      </p>
      <p>
        The Good version writes down a number on every request. When an answer arrives, it
        checks whether that request is still the newest one. If a newer request exists,
        the old answer is thrown away and the log says it was ignored. The Bad version
        skips that check, so whatever answer arrives last is shown, even if it belongs to
        the pick before.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        Both demo files use plain JavaScript, not a React API. A{' '}
        <Term id="promise">promise</Term> stands for a value that will settle later. An{' '}
        <Term id="async-function">async function</Term> always returns a promise, and{' '}
        <Term id="await">await</Term> pauses only that function until the promise settles;
        the rest of the program keeps running. The paused part resumes from the{' '}
        <Term id="event-loop">event loop</Term>, so the two responses resume in the order
        their delays finish, not in the order the requests were sent.
      </p>
      <p>
        That timing is a <Term id="race-condition">race condition</Term>: the result
        depends on which answer arrives last. The Good file gives each request the next
        id and keeps the newest id in a ref. When a response comes back it compares its
        own id with the newest one; a mismatch means the response has been superseded,
        so it is a <Term id="stale-response">stale response</Term> and is ignored. The Bad
        file has no id, so every response calls the setter and the last arrival wins.
      </p>
      <p>
        The same race can happen inside an effect when a component fetches data as its
        dependencies change; lesson b19 covers that case, with an ignore flag and an
        AbortController as the cancellation tools.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: the last response wins</h3>
      <p>
        Select the Bad variant, set Delays to &quot;First request slower&quot; and click
        &quot;Pick red, then blue&quot;. Blue&apos;s items appear first in the results
        list. About half a second later red&apos;s items replace them, while the line
        above still says &quot;You picked: blue&quot;.
      </p>
      <p>
        Why: the log shows blue arriving before red, and the Timeline shows two setState
        events: blue&apos;s answer writes the results, then red&apos;s slower answer writes
        them again. The code runs setResults in arrival order, so the older request has
        the last word.
      </p>
      <p>
        The Good variant fixes it by comparing the request id with the newest id before
        writing. Red&apos;s late answer is logged as &quot;arrived red - ignored, not the
        latest&quot; and the blue results stay.
      </p>
    </div>
  );
}

export const b04Lesson: Lesson = {
  id: 'b04',
  track: 'beginner',
  lab: 'none',
  title: 'Async JS: promises, await, response order',
  plainGoal:
    'Send two requests right after each other, watch the answers arrive out of order, then ignore the stale one.',
  variants: b04Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Network',
      steps: [
        'This demo simulates its requests with fakeApi (a timer), so the Network tab lists nothing for them. Use it on a real app that sends requests.',
        'Here, select the Bad variant, set Delays to "First request slower", click "Pick red, then blue" and read the demo log: red is sent first and arrives last.',
        'In a real app, open the Network tab, throttle the connection and read the request list the same way: the response order follows how long each request takes, not the order they were sent in.',
      ],
    },
    {
      tool: 'Console',
      steps: [
        'This demo writes nothing to the Console; read the times its own log prints. In your own code, add a temporary console.log with a timestamp on each side of await.',
        'Both "sent" lines appear before either answer arrives, then the answers appear in the order their delays finish.',
        'The timestamps show that the second answer can carry data for the first request.',
      ],
    },
    {
      tool: 'This demo and its Timeline',
      steps: [
        'Compare the demo log with the Timeline while the Bad variant runs.',
        'The log shows "arrived blue" then "arrived red"; the Timeline shows a setState ColorSearch event for each, with red\'s setState last.',
        'The last setState carries the older request\'s data, which is why the results no longer match "You picked".',
      ],
    },
  ],
  versions: {
    same: 'Promises, async/await and the event loop are plain JavaScript, so the race behaves the same in React 18 and 19: a response that arrives last writes state. The same race inside an effect, where changing dependencies start a new request before the old one answers, is lesson b19.',
    source: 'https://react.dev/learn/you-might-not-need-an-effect#fetching-data',
  },
  review: [
    {
      snippet: `async function load(color) {
  const response = await fakeApi(\`/colors/\${color}\`);
  showResults(response);
}

function pickRedThenBlue() {
  load('red');
  load('blue');
}`,
      question:
        'The user clicks once, so red is requested before blue. Red\'s answer arrives last. What does the results list show?',
      choices: [
        'Red results, because the last answer to arrive calls showResults',
        'Blue results, because blue was requested last',
        'Nothing, because two requests cannot run at the same time',
      ],
      answer: 0,
      why: 'Without a request id or an ignore check, every answer calls showResults. The last one to arrive wins, not the last one sent.',
    },
    {
      snippet: `const requestId = useRef(0);

async function search(query) {
  const id = requestId.current;
  requestId.current += 1;
  const data = await fakeApi(query);
  if (id === requestId.current) {
    setResults(data);
  }
}`,
      question: 'Every answer is thrown away, so the results never change. Why?',
      choices: [
        'The id is read before the counter is increased, so it can never equal the newest id',
        'fakeApi only allows one request at a time',
        'await must be removed before a setter can be called',
      ],
      answer: 0,
      why: 'Reading requestId.current into id and only then increasing the counter makes the saved id one behind the newest id. The equality check fails for every response; the increment has to come before the read.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain async JavaScript and response order: promises, async functions, await, the event loop and stale responses. I understand functions, variables, objects and basic React components.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['async-order'],
  pitfalls: ['old-results-appear'],
  troubleshooting: {
    describe:
      'Expected: after "Pick red, then blue" the results match the latest pick, blue. Actual: on the Bad variant with "First request slower", red results replace the blue ones while "You picked: blue" stays on screen.',
    locate:
      'The results paragraph and list in the demo; both come from the results state owned by the ColorSearch component.',
    inspect:
      'React DevTools > Components > ColorSearch > Hooks: the results state holds red items while the picked state holds blue. The demo log and the Timeline show two setState events in arrival order.',
    order:
      'The requests are sent red then blue, but the blue answer arrives at about 100 ms and the red answer at about 600 ms. setResults runs in that arrival order, so the red (older) answer is the last writer. With Random the order can change from run to run.',
    hypothesis:
      'If the results do not match the latest pick, check whether every response writes state. If it does, give each request an id and ignore a response whose id is not the newest one, then repeat the click and watch the log.',
    prevent:
      'A test that uses the fixed delays and asserts that the latest pick\'s results survive a slow older response. In effects, use an ignore flag or an AbortController in the cleanup (b19).',
  },
};
