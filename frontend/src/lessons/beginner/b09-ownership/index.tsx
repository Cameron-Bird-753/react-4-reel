// Lesson b09 shell: the demos and their tests land first, as the task's step 1
// asks; the lesson text is written in step 2
// (docs/architecture/lessons-m6-spec.md section b09 and section 0).
import type { Lesson } from '../../../engine/types';
import { b09Variants } from './variants';

function TextFollows() {
  return <p>The lesson text for b09 is written in the next step.</p>;
}

export const b09Lesson: Lesson = {
  id: 'b09',
  track: 'beginner',
  lab: 'shop',
  title: 'Ownership: who owns what',
  plainGoal:
    'See how one owner for a value keeps every display in step, and what happens when two components keep their own copy or a child writes into the parent data.',
  variants: b09Variants,
  controls: ['mount', 'strict'],
  Plain: TextFollows,
  Technical: TextFollows,
  whatBreaks: TextFollows,
  spotIt: [
    {
      tool: 'React DevTools > Components',
      steps: ['Read the owners chain and the hooks of each component.'],
    },
  ],
  versions: {
    same: 'State ownership works the same in React 18 and 19: the component that calls useState owns the value, and the components below read it through props.',
    newIn19: false,
    source: 'https://react.dev/learn/sharing-state-between-components',
  },
  review: [
    {
      snippet:
        'function Header() {\n  const [count] = useState(0);\n  return <p>Cart: {count}</p>;\n}',
      question: 'The cart panel says 2 but this header says 0. Why?',
      choices: [
        'The header owns a second copy of the count that nothing updates',
        'The paragraph needs a key',
        'useState cannot hold a number',
      ],
      answer: 0,
      why: 'Each useState call creates its own state. The panel updates its copy; the header never hears about the add, so its copy stays 0. The cart needs one owner.',
    },
  ],
  learnMore:
    'I am learning React (beginner level). Explain state ownership, single source of truth, lifting state up and callback props.',
  concepts: ['ownership', 'data-flow'],
  pitfalls: ['two-places-different-values'],
};
