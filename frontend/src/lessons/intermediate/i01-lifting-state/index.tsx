// Lesson i01 scaffold: the demos and variants are ready; the lesson text is
// written in the next step (docs/architecture/lessons-m13-spec.md section i01).
import type { Lesson } from '../../../engine/types';
import { i01Variants } from './variants';

function Placeholder() {
  return <p>Lesson text is written in the next step.</p>;
}

export const i01Lesson: Lesson = {
  id: 'i01',
  track: 'intermediate',
  lab: 'shop',
  title: 'Lifting state and a single source of truth',
  plainGoal:
    'Keep a shared value in one component, pass it down as props, and let every display read that one copy.',
  variants: i01Variants,
  controls: ['mount', 'strict'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [
    {
      tool: 'React DevTools > Components > hooks',
      steps: ['Select each component and read its hooks.'],
    },
  ],
  versions: {
    same: 'Lifting state up is the same in React 18 and 19; no version-specific API is involved.',
    source: 'https://react.dev/learn/sharing-state-between-components',
  },
  review: [
    {
      snippet: `const [filter] = useState(props.filter);`,
      question: 'Why does the child ignore a new filter prop?',
      choices: [
        'The prop is copied into state once, when the child mounts',
        'The parent forgot to render the child',
        'useState always re-runs its initialiser on every render',
      ],
      answer: 0,
      why: 'useState runs its initialiser only on the first render, so the copy keeps the first prop value.',
    },
  ],
  learnMore: `I am learning React (intermediate level). Explain lifting state up and a single source of truth. I understand function components, props, one-way data flow and useState.`,
  concepts: [],
  pitfalls: [],
};
