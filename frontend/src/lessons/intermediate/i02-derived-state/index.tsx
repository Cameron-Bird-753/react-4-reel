// Lesson i02 scaffold: the demos and variants are ready; the lesson text is
// written in the next step (docs/architecture/lessons-m13-spec.md section i02).
import type { Lesson } from '../../../engine/types';
import { i02Variants } from './variants';

function Placeholder() {
  return <p>Lesson text is written in the next step.</p>;
}

export const i02Lesson: Lesson = {
  id: 'i02',
  track: 'intermediate',
  lab: 'shop',
  title: 'Derived state',
  plainGoal:
    'Work a value out from props or state during render instead of storing a second copy and keeping it in sync.',
  variants: i02Variants,
  controls: ['mount', 'strict', 'step'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [
    {
      tool: 'Timeline',
      steps: ['Look for an extra render and commit after one change.'],
    },
  ],
  versions: {
    same: 'Calculating a derived value during render is the same in React 18 and 19; no version-specific API is involved.',
    source: 'https://react.dev/learn/you-might-not-need-an-effect',
  },
  review: [
    {
      snippet: `const [total, setTotal] = useState(0);
useEffect(() => setTotal(items.reduce((sum, item) => sum + item.price, 0)), [items]);`,
      question: 'Why does the total show the previous value for one commit?',
      choices: [
        'The total is a second copy in state; the render that changes items still reads the old copy',
        'useEffect always runs before the render',
        'The reducer is not memoised',
      ],
      answer: 0,
      why: 'The render reads the state copy, and only the effect after the commit writes the new calculation, so the next render has it.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain derived state and why a calculated value does not belong in useState. I understand function components, props, useState and useEffect.`,
  concepts: [],
  pitfalls: [],
};
