// Field Guide entry: two places on the page show different values for the same
// thing (lesson b09, docs/architecture/lesson-spec.md section 11). The demo
// reuses the lesson's Good one-owner cart and its Bad variant where Header and
// CartPanel each keep their own count, so the learner sees two owners drift and
// the one-owner version keep both displays in step.
import {
  goodCartVariant,
  twoCartCountsVariant,
} from '../../../lessons/beginner/b09-ownership/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'two-places-different-values',
  symptom:
    'The same fact is shown in two places, but each display keeps its own copy and the two disagree after a change.',
  plainSymptom: 'Two places show different values for the same thing',
  category: 'state',
  causes: [
    {
      cause:
        'Two components each call useState for the same idea, so each owns a separate copy. A change updates one copy, and the other component never hears about it, so the two displays drift apart. Later React lessons meet the same bug when a child writes into the parent data instead of asking the owner.',
      howToConfirm: [
        {
          tool: "React DevTools > Components and the State tab (this entry's demo)",
          steps: [
            'Select "Bad: two cart counts" and add both products: the panel says 2 items while the header still says 0 items.',
            'Select Header in React DevTools > Components and read its hooks: a state value of 0. Select CartPanel: a separate state hook with 2.',
            'Switch to the Good variant: only ShopPage has a cart state hook, and Header and CartPanel read the count from props, so both show the same number.',
          ],
        },
        {
          tool: 'Troubleshooting step 3: walk up to the owner',
          steps: [
            'Start at the wrong display and follow the "rendered by" chain upwards.',
            'At each step ask whether the component holds the value in state or only receives it through props.',
            'If two components each hold a hook for the value, they are two owners; if no component above the wrong display can write the value, the value needs to move to a common parent.',
          ],
        },
      ],
      fix: 'Keep one owner: lift the shared value to the closest common parent, pass it down to both displays as props, and pass a callback prop down for changes. The owner updates its own state, and one render writes both displays.',
    },
  ],
  demo: { good: goodCartVariant, bad: twoCartCountsVariant },
  concepts: ['ownership', 'data-flow'],
  lessons: ['b09', 'i01', 'r12'],
  scene: 'one-value',
  learnMore: `I am learning React (beginner level). Explain why two places on the page show different values for the same thing. I understand components, props, one-way data flow and useState.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
