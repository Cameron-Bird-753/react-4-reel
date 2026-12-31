// Field Guide entry: a Suspense fallback that never settles because the
// component creates a new promise on every render (docs/architecture/
// lesson-spec.md section 11 and lessons-m15-spec.md section a06: the new
// `async/suspends-forever` entry, "Loading never ends with Suspense", cause: a
// new promise each render). The demo is the a06 Bad variant in the lesson
// folder, which stops itself after ten requests and shows the guard message.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'suspends-forever',
  symptom:
    'A component reads a promise with use() inside a Suspense boundary, but the fallback stays on screen and the request runs again and again: each render creates a new promise, so React suspends on new work on every retry and never commits the component with the resolved value.',
  plainSymptom: 'Loading never ends with Suspense',
  category: 'async',
  causes: [
    {
      cause:
        'The promise is created during render and passed to use, for example use(fetchWidget(id)) or use(fakeApi(path, ...)) inline. The retry that follows a resolved promise renders the component again, creates another promise and starts the request over, so the component never commits a result; a ref or state inside it is lost on every attempt because the attempt never commits.',
      howToConfirm: [
        {
          tool: 'the demo on screen (lesson a06)',
          steps: [
            'Open the a06 Bad "a new promise on every render" variant: the loading line stays up until the guard message reports the number of requests started.',
            'After ten requests the module-level guard stops the loop and shows its message, which proves each retry started another request.',
            'Compare with the Good dashboard: each widget reads a cached promise, so its fallback is replaced by content once.',
          ],
        },
        {
          tool: 'Network panel',
          steps: [
            'In your app, open the Network panel with Preserve log on and mount the component: the same request appears once per retry instead of once.',
            'The a06 demos simulate their data requests, so they add no rows there; only the lazy widget\u2019s own module is fetched.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the use( call and read its argument: an inline call such as use(fetchWidget(id)) creates the promise in render.',
            'Check whether the promise comes from a cache keyed by the request, or from a prop or event that created it outside render; only that version stays the same on the retry.',
          ],
        },
      ],
      fix: 'Make the promise stable across renders: read it from a promise cache keyed by the request (start the request once, store the promise, return the same promise to every render and retry) or create it outside render and pass it in. A fetching library that integrates with Suspense does the same job. Keep the promise per request, not per component render, so a retry reads the promise that is already pending.',
    },
  ],
  concepts: ['async-order'],
  lessons: ['a06', 'a12'],
  learnMore: `I am learning React (advanced level). Explain why a Suspense fallback can stay forever when a component creates a new promise on every render. I understand components, props, state, rendering, Suspense, use and promises.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
