// Field Guide entry: a request with no loading and no error state
// (lesson b19, docs/architecture/lesson-spec.md section 11 and the seed line
// "Spinner never stops / error never shown"). No demo: the lesson's
// no-loading-error Bad variant shows it on screen, and the point is easier to
// confirm in the Network panel than in a copied component.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'spinner-never-stops',
  symptom:
    'The spinner never stops or the error never appears: the screen shows the empty list both while the request is pending and after it has failed, because only the success case is handled.',
  plainSymptom: 'Spinner never stops',
  category: 'async',
  causes: [
    {
      cause:
        'The request code has no loading state and no error state. It writes the result in the promise then and either has no catch or an empty catch, so a request that is still pending and a request that failed look the same on screen.',
      howToConfirm: [
        {
          tool: 'Network',
          steps: [
            'In a real app (the lesson demo simulates its requests with a timer), open the browser DevTools Network tab and make the request fail: choose Offline, or block the request URL, then repeat the search.',
            'Read the request row: it finishes with a failure status, while the page shows no message and no loading indicator.',
          ],
        },
        {
          tool: 'This lesson\'s Bad demo (lesson b19)',
          steps: [
            'Select "Bad: no loading or error state", set Delays to "First request slower" and tick "Fail the request".',
            'Type a query of three letters or more and wait for the delay: the list stays empty and nothing on screen says the search is loading or that it failed.',
          ],
        },
        {
          tool: 'Console',
          steps: [
            'Repeat the failing request with the Console open.',
            'If the promise has no catch at all, React or the browser reports an unhandled rejection; with an empty catch there is no output and the silence is the bug.',
          ],
        },
      ],
      fix: 'Keep a status value (idle, loading, done, error) next to the data: set loading before the request, done in then, and error in catch, and render a loading line and an error message from that status.',
    },
  ],
  concepts: ['async-order'],
  lessons: ['b19'],
  learnMore: `I am learning React (beginner level). Explain why a spinner never stops or an error never appears after a request. I understand effects, promises and async/await.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
