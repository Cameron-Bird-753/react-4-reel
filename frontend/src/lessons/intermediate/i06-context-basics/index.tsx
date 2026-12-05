// Lesson i06: Context basics. The lesson text is written in step 2
// (docs/architecture/lessons-m13-spec.md section i06); this placeholder keeps
// the registry valid while the demos land.
import type { Lesson } from '../../../engine/types';
import { i06Variants } from './variants';

function Placeholder() {
  return <p>The i06 lesson text is written in step 2.</p>;
}

export const i06Lesson: Lesson = {
  id: 'i06',
  track: 'intermediate',
  lab: 'chat',
  title: 'Context basics',
  plainGoal:
    'Provide a value once at the top of the tree and read it in a deep component, instead of passing it through every component in between.',
  variants: i06Variants,
  controls: ['mount', 'strict'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [{ tool: 'React DevTools', steps: ['Find the nearest provider above the item.'] }],
  versions: {
    same: 'createContext and useContext are unchanged between React 18 and 19.',
    source: 'https://react.dev/blog/2024/12/05/react-19#context-as-a-provider',
  },
  review: [
    {
      snippet: 'const user = useContext(CurrentUserContext);',
      question: 'Where does the value come from?',
      choices: ['The nearest provider above the component', 'The component props'],
      answer: 0,
      why: 'useContext reads from the nearest provider above the calling component.',
    },
  ],
  learnMore:
    'I am learning React (intermediate level). Explain context, providers and composition.',
  concepts: ['data-flow'],
  pitfalls: ['value-is-default'],
};
