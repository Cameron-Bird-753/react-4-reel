// Field Guide entry for the Optimisation track
// (docs/architecture/visuals-spec.md section 3, lesson-spec.md section 11).
import { goodVariant, objectDepVariant } from '../../../lessons/optimisation/o04-memo-misses/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'usememo-recalculates',
  symptom:
    'A calculation in useMemo runs on every render although its inputs look the same.',
  plainSymptom: 'useMemo calculates every time',
  category: 'performance',
  causes: [
    {
      cause:
        'A dependency is an object, array or function made in the component, so it is new on each render.',
      howToConfirm: [
        {
          tool: 'a log in the factory',
          steps: [
            'Put console.log in the function for a moment and do something unrelated: the line appears each time.',
          ],
        },
        {
          tool: 'the calculation count (lesson o04)',
          steps: [
            'Open "never a hit" and type three letters: the count goes up by three.',
          ],
        },
      ],
      fix: 'List the simple values inside the object, or make the object inside the factory, or move it out of the component if it never changes.',
    },
    {
      cause:
        'The dependency really changes each time, for example the text of the input that is being typed.',
      howToConfirm: [
        {
          tool: 'the dependency list',
          steps: [
            'Ask which value changes on each key. Then the calculation has to run, and useMemo cannot help.',
          ],
        },
      ],
      fix: 'Make the calculation itself quicker, or give it a value from useDeferredValue and list that deferred value as the dependency (lesson a05).',
    },
  ],
  demo: { good: goodVariant, bad: objectDepVariant },
  concepts: ['identity'],
  lessons: ['o04', 'a02'],
  scene: 'memo-slot',
  learnMore: `I am learning React (optimisation track). Explain why useMemo may calculate on every render. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an object made in render as a dependency, and a dependency that changes on each key), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
