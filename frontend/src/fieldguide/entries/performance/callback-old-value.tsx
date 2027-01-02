// Field Guide entry for the Optimisation track
// (docs/architecture/visuals-spec.md section 3, lesson-spec.md section 11).
import { goodVariant, emptyDepsVariant } from '../../../lessons/optimisation/o03-callback-old-value/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'callback-old-value',
  symptom:
    'A button or callback made with useCallback works with a value from an earlier render, although the screen shows the new one.',
  plainSymptom: 'useCallback works with an old value',
  category: 'performance',
  causes: [
    {
      cause:
        'The callback reads state or props that are not in its dependency list, so React keeps a function from an earlier render.',
      howToConfirm: [
        {
          tool: 'the lint rule',
          steps: [
            'Run ESLint with react-hooks/exhaustive-deps: it names the missing value.',
          ],
        },
        {
          tool: 'the lab (lesson o03)',
          steps: [
            'Open "stuck at one" and press Add alert three times: the number stays at 1.',
          ],
        },
      ],
      fix: 'List every value the function reads, or use the updater form of the setter so that it reads none. If there is no useCallback in the code and you still see old values, see "function shows an old value".',
    },
  ],
  demo: { good: goodVariant, bad: emptyDepsVariant },
  concepts: ['snapshot'],
  lessons: ['o03', 'b17'],
  scene: 'stale-closure',
  learnMore: `I am learning React (optimisation track). Explain why a useCallback function can see old state. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an empty dependency list, and one missing value), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
