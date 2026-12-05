// Field Guide entry: a random value changes on every render (lesson b10,
// docs/architecture/lesson-spec.md section 11 and the seed line "Random/changing
// values every render"). The demo reuses the lesson's Good ticket desk and its
// Bad variant that calls Math.random() in render, so the learner sees a stable
// ticket next to one that changes with every keystroke.
import {
  goodTicketDeskVariant,
  randomInRenderVariant,
} from '../../../lessons/beginner/b10-render-commit/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'random-values-every-render',
  symptom:
    'A value made with Math.random() or Date.now() changes every time the component renders: it changes when you type in an unrelated field, and two development renders of one change can disagree.',
  plainSymptom: 'Random values change on every render',
  category: 'rendering',
  causes: [
    {
      cause:
        'The component calls Math.random() (or reads Date.now()) during render, so its output depends on something other than props and state. A render must return the same result for the same inputs; a random call in the body makes every render a new result, and React may render more often than the page changes.',
      howToConfirm: [
        {
          tool: "this entry's demo",
          steps: [
            'Select "Bad: random values in render" and note the ticket number.',
            'Type one character in the name field: the ticket number changes even though nothing about the ticket changed.',
            'Switch to the Good variant and type: the ticket number stays, because it was made once in a useState initializer.',
          ],
        },
        {
          tool: 'Timeline, StrictMode and the State & leaks panel',
          steps: [
            'Type a letter in the Bad variant and read the Timeline: setState, render, commit. The render returned a new number for the same state.',
            'With StrictMode on, one keystroke renders twice and the two renders can make different numbers before the second commits.',
            'Select the component in React DevTools > Components: the ticket is not a hook value there, which shows the number is recalculated in the component body instead of remembered in state.',
          ],
        },
      ],
      fix: 'Make the value once and remember it: a useState initializer (useState(() => createValue())) or a value created in an event handler when the action really happens, then read it from state. Render then calculates the same output for the same props and state.',
    },
  ],
  demo: { good: goodTicketDeskVariant, bad: randomInRenderVariant },
  concepts: ['pure-render'],
  lessons: ['b10'],
  learnMore: `I am learning React (beginner level). Explain why a random value inside a component changes on every render and how to keep it stable. I understand components, props, state and the render/commit split.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (Math.random in render, and Date.now in render), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
