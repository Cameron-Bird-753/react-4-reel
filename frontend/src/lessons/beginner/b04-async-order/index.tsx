// Lesson b04: asynchronous JavaScript and response order
// (docs/architecture/curriculum.md, beginner track, no lab;
// docs/architecture/lesson-spec.md sections 2 and 5). The demos live beside
// this file; `variants.ts` collects them so the "Old search results appear"
// Field Guide entry shows the same Good and Bad code.
import type { Lesson } from '../../../engine/types';
import { b04Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Two letters posted on different days can arrive in any order. Requests over a
        network are the same: a request sent first can come back last, because each one
        takes its own time. Code that assumes &quot;sent first = arrives first&quot; shows
        the wrong answer about half the time.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        This is plain JavaScript: a promise stands for an answer that will arrive later,
        and an async function always returns one. Await pauses that function until the
        promise settles; the rest of the program keeps running, and the paused part
        resumes from the event loop.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <p>
        The Bad variant does not check which answer belongs to the latest request, so the
        last answer to arrive writes the results, whichever pick asked for it.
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
        'Open the browser DevTools Network tab and throttle the connection so one response is slow.',
        'Click "Pick red, then blue" and read the request list: the red request finishes after the blue one.',
      ],
    },
  ],
  versions: {
    same: 'This lesson is plain JavaScript: promises and the event loop behave the same in React 18 and 19.',
    source: 'https://react.dev/learn/you-might-not-need-an-effect#fetching-data',
  },
  review: [
    {
      snippet: `async function load(color) {
  const response = await fakeApi(\`/colors/\${color}\`);
  showResults(response);
}`,
      question: 'The user picks red, then blue. The red answer arrives last. What does the screen show?',
      choices: [
        'Red results, because the last answer to arrive calls showResults',
        'Blue results, because blue was picked last',
        'Nothing, because two requests cannot run at the same time',
      ],
      answer: 0,
      why: 'Without a request id or an ignore check, every answer writes the results. The last one to arrive wins, not the last one sent.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain async JavaScript and response order: promises, async functions, await and the event loop. I understand functions, variables and objects.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: [],
  pitfalls: ['old-results-appear'],
};
