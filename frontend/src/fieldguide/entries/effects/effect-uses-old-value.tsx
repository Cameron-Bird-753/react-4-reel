// Field Guide entry: an effect that keeps using an old value (lesson b17,
// docs/architecture/lesson-spec.md section 11 and the seed line "Effect uses an
// old value"). The demo reuses the lesson's Good step clock and its Bad
// missing-dep clock.
import {
  goodStepClockVariant,
  missingDepVariant,
} from '../../../lessons/beginner/b17-effect-deps/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'effect-uses-old-value',
  symptom:
    'A value changes on screen, but the effect and the timer or listener it started keep using the old value. The step select says 5 s while the clock still adds 1, and the Timeline shows no new effect run after the change.',
  plainSymptom: 'Effect uses an old value',
  category: 'effects',
  causes: [
    {
      cause:
        'The effect reads a value that is missing from its dependency array. React never re-runs the effect, so the interval, listener or callback keeps the closure from the render when the effect last ran: a stale closure.',
      howToConfirm: [
        {
          tool: 'Timeline (this entry\'s demo)',
          steps: [
            'Select "Bad: missing dependency" and change the step to 5 s: the render and commit happen, but no effect run line follows.',
            'The only effect run line is still "(first run)" from mount, which means the running effect never got the new value.',
            'Compare with the Good variant, where the step change adds an effect run line with "(deps changed: 0)".',
          ],
        },
        {
          tool: 'React DevTools > Components',
          steps: [
            'Select the clock and read the Hooks panel: the step state is 5 while the clock value still goes up by 1 per tick.',
            'The demo line "Effect still adds" shows the value the running interval captured, which disagrees with the state.',
          ],
        },
      ],
      fix: 'Add the missing value to the dependency array so the effect re-runs and restarts its timer or listener with the new value. If the effect should not restart, move the reading out of the effect (compute it in render or read it from a ref).',
    },
    {
      cause:
        'The dependency array was emptied (or the lint rule disabled) to silence the exhaustive-deps warning. The warning was telling the truth: the effect reads a changing value, and the empty array promises that it never will.',
      howToConfirm: [
        {
          tool: 'the hooks lint rule',
          steps: [
            'Run the linter with react-hooks/exhaustive-deps on: it names the value the effect reads that the array is missing.',
            'Check the file for an empty array on an effect that reads props or state, or for a disable comment that hides the warning.',
          ],
        },
        {
          tool: 'Console',
          steps: [
            'Log the captured value inside the effect (in your own copy): it prints the first render\'s value and never the new one.',
            'Log the same value during render: it shows the current value, so the difference confirms the stale closure.',
          ],
        },
      ],
      fix: 'Restore the dependency instead of suppressing the rule: list the value, or restructure the effect so it does not need it. Keep the exhaustive-deps rule on in the project so the next omission is caught before it ships.',
    },
  ],
  demo: { good: goodStepClockVariant, bad: missingDepVariant },
  concepts: ['effects-sync'],
  lessons: ['b17'],
  learnMore: `I am learning React (beginner level). Explain why an effect keeps using an old value and what a stale closure is. I understand rendering, state, effects and the dependency array.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a missing dependency and an emptied dependency array), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
