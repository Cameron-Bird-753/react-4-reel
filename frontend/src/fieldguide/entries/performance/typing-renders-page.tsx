// Field Guide entry for the Optimisation track
// (docs/architecture/visuals-spec.md section 3, lesson-spec.md section 11).
import { goodVariant, stateTooHighVariant } from '../../../lessons/optimisation/o05-state-placement/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'typing-renders-page',
  symptom:
    'Each key typed in one input renders the whole page, including slow parts that do not use the text. No context is involved.',
  plainSymptom: 'One input makes the whole page render',
  category: 'performance',
  causes: [
    {
      cause:
        'The state of the input lives high up in the tree, so each key renders that component and everything below it.',
      howToConfirm: [
        {
          tool: 'Highlight updates in React DevTools',
          steps: [
            'Turn it on and type: frames flash around the whole page and not only around the input.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the useState of the text and all places that read it. If they are all close to the input, the state is too high.',
          ],
        },
      ],
      fix: 'Move the input and its state into a small component. Pass slow parts in as children from above, or put memo on the slow part. If the state is in a context, see "everything re-renders when typing".',
    },
  ],
  demo: { good: goodVariant, bad: stateTooHighVariant },
  concepts: ['ownership'],
  lessons: ['o05', 'i07'],
  learnMore: `I am learning React (optimisation track). Explain why typing in one input can render a whole page. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (state at the top of the tree, and memo around a component with JSX children), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
