// Field Guide entry: a child keeps showing an old value after its parent passes
// a new prop, because it copied the prop into its own state when it mounted
// (lesson i01, docs/architecture/lesson-spec.md section 11 and
// docs/architecture/lessons-m13-spec.md section i01). The demo reuses the
// lesson's one-owner Shop and its Bad variant that copies the filter into
// ProductList state.
import {
  copiedIntoChildStateVariant,
  goodFilterAndListVariant,
} from '../../../lessons/intermediate/i01-lifting-state/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'props-copied-into-state',
  symptom:
    'A child keeps showing an old value after its parent passes a new prop, because the child copied the prop into its own state when it mounted.',
  plainSymptom: 'A child ignores new props',
  category: 'state',
  causes: [
    {
      cause:
        'The child reads a prop once and stores it in useState, so the initial state is a snapshot of the first prop. When the parent renders again with a new prop, React does not re-run the initialiser of an existing useState, and the child keeps rendering its mount-time copy while the parent moves on.',
      howToConfirm: [
        {
          tool: "React DevTools > Components and the State tab (this entry's demo)",
          steps: [
            'Select "Bad: filter copied into child state" and change the filter to Garden: the page text says "Page filter: garden" while the list still says "List filter: all".',
            'Select ShopPage in React DevTools > Components and read its hooks: filter is "garden". Select ProductList: its own hook still holds "all", the value it copied when it mounted.',
            'Switch to the Good variant: ProductList has no hook for the filter, and its rows follow the filter prop on every change.',
          ],
        },
        {
          tool: 'Troubleshooting step 3: walk up to the owner',
          steps: [
            'Start at the display that did not update and follow the "rendered by" chain upwards.',
            'At each component ask whether the value comes from a prop or from a useState hook; a hook holding a prop value is a copy.',
            'If the owner above renders with the new value while the child hook stays old, the child copied the prop instead of reading it.',
          ],
        },
      ],
      fix: 'Do not copy the prop into state. Read the prop during render, or calculate the value from it, and keep the state in the owner that also changes it. If the child genuinely needs its own state, give it a key that changes when the source value changes, or update it in the owner instead of a child hook.',
    },
  ],
  demo: { good: goodFilterAndListVariant, bad: copiedIntoChildStateVariant },
  concepts: ['ownership', 'data-flow'],
  lessons: ['i01'],
  learnMore: `I am learning React (intermediate level). Explain why a child keeps showing an old value after its parent passes a new prop. I understand components, props, one-way data flow and useState.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
