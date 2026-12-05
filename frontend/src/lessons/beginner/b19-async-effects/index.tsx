// Lesson b19: Async in effects: out-of-order responses (docs/architecture/
// lessons-m7-spec.md section b19 and section 0). Step 1 registers the lesson
// with its five variants; the full lesson text follows in step 2.
import type { Lesson } from '../../../engine/types';
import { b19Variants } from './variants';

function Plain() {
  return (
    <p>
      A search box sends a request for every query you type. An older request can
      answer after the newer one, so the screen can show results for a word you
      no longer have in the box.
    </p>
  );
}

function Technical() {
  return (
    <p>
      An effect on the query starts a request after each commit. Its cleanup runs
      before the next request, so an ignore flag or an AbortController decides
      which response may still write state.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      Without a check the last response wins, without a status there is no
      loading or error line, and without a cleanup a response can call setState
      after the component has unmounted.
    </p>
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
      tool: 'Timeline: response order',
      steps: ['Watch the request and setState lines while two searches run.'],
    },
  ],
  versions: {
    same: 'Fetching and cancelling in an effect works the same in React 18 and 19.',
    source: 'https://react.dev/learn/synchronizing-with-effects#fetching-data',
  },
  review: [
    {
      snippet: `useEffect(() => {
  fakeApi('/search/' + query).then((data) => setResults(data));
}, [query]);`,
      question: 'Which results can stay on screen after a fast second search?',
      choices: [
        'The older search, if its slower answer arrives last',
        'Only the newest search, because effects run in order',
        'Neither search, because two requests cannot overlap',
      ],
      answer: 0,
      why: 'Without an ignore flag or an abort, the last answer to arrive calls setResults, even when it belongs to an older query.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain fetching inside an effect and out-of-order responses to me.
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
};
