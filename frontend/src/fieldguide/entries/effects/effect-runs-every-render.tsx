// Field Guide entry: an effect that runs after every render (lesson b17,
// docs/architecture/lesson-spec.md section 11 and the seed line "Effect runs
// on every render"). The demo reuses the lesson's Good step clock and its Bad
// no-deps-array clock.
import {
  goodStepClockVariant,
  noDepsArrayVariant,
} from '../../../lessons/beginner/b17-effect-deps/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'effect-runs-every-render',
  symptom:
    'An effect runs after every render: a timer restarts, a log fills the Console, or a request is sent again on every keystroke. The Timeline shows an effect run line for every render instead of one line on mount.',
  plainSymptom: 'Effect runs on every render',
  category: 'effects',
  causes: [
    {
      cause:
        'The effect has no dependency array, so React has no list to compare and runs it after every commit. Anything the effect reads from the component is captured from the latest render, and every state update runs the effect again.',
      howToConfirm: [
        {
          tool: 'Timeline (this entry\'s demo)',
          steps: [
            'Select "Bad: no dependency array" and watch the effect run line for every tick: it ends with "(no deps array)" instead of "(first run)" or "(deps changed: ...)".',
            'Compare with the Good variant, where ticking adds render and commit lines but no new effect run line.',
          ],
        },
        {
          tool: 'Console',
          steps: [
            'Put console.log("effect") at the top of the effect (in your own copy) and open the Console.',
            'If the log prints after every click or every second, the effect has no dependency array; if it prints once on mount, the array is present.',
          ],
        },
      ],
      fix: 'Add a dependency array and list every value from the component that the effect reads. Use an empty array only when the effect reads nothing that changes and returns its own cleanup; if it reads a prop or state, list it.',
    },
    {
      cause:
        'The dependency array contains a new object or function from render, such as `const options = { step }`. React compares dependencies with Object.is, so a fresh object is a change on every render even when its contents are the same, and the effect runs again.',
      howToConfirm: [
        {
          tool: 'Timeline',
          steps: [
            'Watch the effect run line while changing nothing: it keeps saying "(deps changed: 0)" even though the step value did not change.',
            'Count the lines after one interaction: if each render adds another effect run line, the dependency is being rebuilt in render.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the value in the dependency array: an object literal, an array literal or an inline function created in the component body is a new identity every render.',
            'Compare with the Good clock, where the settings object is created inside the effect and only the primitive step is in the array.',
          ],
        },
      ],
      fix: 'Depend on the primitive values the effect reads (step, id, query) and build objects inside the effect, or move expensive stable values into useMemo/useCallback. Never put a value you just created in render into the deps only to satisfy the lint rule.',
    },
  ],
  demo: { good: goodStepClockVariant, bad: noDepsArrayVariant },
  concepts: ['effects-sync'],
  lessons: ['b17'],
  learnMore: `I am learning React (beginner level). Explain why an effect runs after every render and how the dependency array controls it. I understand rendering, state, effects and StrictMode.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an effect with no dependency array, and an object created in render inside the deps), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
