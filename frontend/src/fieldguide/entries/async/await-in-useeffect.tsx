// Field Guide entry: an async function passed straight to useEffect (lesson
// b19, docs/architecture/lesson-spec.md section 11 and the seed line
// "`await` inside `useEffect` callback error / warning -> async function passed
// directly to useEffect"). No demo: the development warning and the returned
// promise are the evidence.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'await-in-useeffect',
  symptom:
    "An async function is passed straight to useEffect, or the callback itself contains await: React warns that an effect must not return anything besides a cleanup function, and cleanup or cancellation for the request is missing.",
  plainSymptom: 'await inside useEffect',
  category: 'async',
  causes: [
    {
      cause:
        'The callback passed to useEffect is async, so it returns a promise. useEffect expects either nothing or a cleanup function, so the returned promise is not a cleanup and React ignores it. The request also has no way to be aborted or ignored when the effect re-runs or the component unmounts.',
      howToConfirm: [
        {
          tool: 'Console',
          steps: [
            'Open the Console in development and repeat the action that mounts the component.',
            'The Console error starts "useEffect must not return anything besides a function, which is used for clean-up" and goes on to say it looks like you wrote useEffect(async () => ...).',
          ],
        },
        {
          tool: 'Reading the effect',
          steps: [
            'Read the first line of the effect: useEffect(async () => { ... }) or useEffect(async function () { ... }).',
            'Both forms hand React a promise instead of a cleanup, and the code after await runs later, outside the effect run React is tracking.',
          ],
        },
      ],
      fix: 'Keep the effect callback synchronous. Define an async function inside it, call it, and return a cleanup that aborts the request or sets an ignore flag; the async function checks that flag before calling a setter.',
    },
  ],
  concepts: ['effects-sync', 'async-order'],
  lessons: ['b19'],
  learnMore: `I am learning React (beginner level). Explain why an async function cannot be passed straight to useEffect. I understand effects, cleanup, promises and async/await.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
