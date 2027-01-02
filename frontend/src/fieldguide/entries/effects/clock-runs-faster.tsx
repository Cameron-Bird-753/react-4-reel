// Field Guide entry: the interval leak of lesson b18
// (docs/architecture/lesson-spec.md section 11). The demo reuses the lesson's
// Good clock and its no-interval-cleanup Bad variant.
import { goodClockVariant, noIntervalCleanupVariant } from '../../../lessons/beginner/b18-effect-cleanup/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'clock-runs-faster',
  symptom:
    'Clock runs too fast, for example twice as fast with StrictMode on, and keeps ticking after it is closed',
  plainSymptom: 'Clock runs faster each time',
  category: 'effects',
  causes: [
    {
      cause:
        'The interval is never cleared, so every mount starts another one. The clock gets faster each time only if those intervals update state that survives the remount (state in a parent or a store). In this demo the state is inside the clock, so it runs twice as fast with StrictMode on, and no faster after later remounts',
      howToConfirm: [
        {
          tool: 'State & leaks (this entry\'s demo)',
          steps: [
            'Select "Bad: no interval cleanup", turn StrictMode on and watch the clock count twice per second.',
            'Open the Timeline: a new interval starts on every mount, and Unmount shows no cleanup for it.',
            'Click Unmount and read the Alive resources list: the intervals still say "LEAK: owner unmounted".',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the effect that calls setInterval.',
            'Check that it returns a function that calls clearInterval with the same handle.',
          ],
        },
      ],
      fix: 'Return a cleanup from the interval effect that calls clearInterval(handle). React runs it before the next effect and on unmount, so each mount has at most one interval.',
    },
  ],
  demo: { good: goodClockVariant, bad: noIntervalCleanupVariant },
  concepts: ['ownership'],
  lessons: ['b18', 'r12'],
  scene: 'effect-cleanup',
  learnMore: `I am learning React (beginner level). Explain why a setInterval started in an effect needs a cleanup. I understand effects and the dependency array.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
