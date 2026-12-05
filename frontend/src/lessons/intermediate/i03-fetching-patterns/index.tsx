// Lesson i03 scaffold: the demos and variants are ready; the lesson text is
// written in the next step (docs/architecture/lessons-m13-spec.md section i03).
import type { Lesson } from '../../../engine/types';
import { i03Variants } from './variants';

function Placeholder() {
  return <p>Lesson text is written in the next step.</p>;
}

export const i03Lesson: Lesson = {
  id: 'i03',
  track: 'intermediate',
  lab: 'shop',
  title: 'Data fetching patterns',
  plainGoal:
    'Load one page of data once and share it, retry a failed request, and show loading, error and data states instead of asking for the same page again and again.',
  variants: i03Variants,
  controls: ['mount', 'strict', 'slowNetwork'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [
    {
      tool: 'Network tab',
      steps: ['Count the requests for one page: more rows than readers means the cache is missing.'],
    },
  ],
  versions: {
    same: 'Sharing a cached request and retrying a failed one is the same in React 18 and 19; no version-specific API is involved.',
    source: 'https://react.dev/learn/synchronizing-with-effects#fetching-data',
  },
  review: [
    {
      snippet: `useEffect(() => {
  fetch('/catalogue').then((response) => response.json()).then(setProducts);
}, []);
useEffect(() => {
  fetch('/catalogue').then((response) => response.json()).then(setFeatured);
}, []);`,
      question: 'How many requests does this component send for one catalogue page?',
      choices: [
        'Two: each effect starts its own request for the same page',
        'One: the browser combines identical requests',
        'None: the effects run only once',
      ],
      answer: 0,
      why: 'Each effect calls fetch itself, so each owns a separate request. A shared cache keyed by the path would let the second reader join the first request.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain data fetching patterns: a cache shared by readers, de-duplicating the same request, retrying with backoff, and loading, error and data states. I understand function components, props, useEffect and promises.`,
  concepts: ['async-order'],
  pitfalls: ['same-request-many-times'],
};
