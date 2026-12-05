// Lesson i05: useReducer and impossible states. The lesson text is written in
// step 2 (docs/architecture/lessons-m13-spec.md section i05); this placeholder
// keeps the registry valid while the demos land.
import type { Lesson } from '../../../engine/types';
import { i05Variants } from './variants';

function Placeholder() {
  return <p>The i05 lesson text is written in step 2.</p>;
}

export const i05Lesson: Lesson = {
  id: 'i05',
  track: 'intermediate',
  lab: 'shop',
  title: 'useReducer and impossible states',
  plainGoal:
    'Keep a screen\u2019s whole status in one reducer value, so two states such as loading and error cannot be on screen at the same time.',
  variants: i05Variants,
  controls: ['mount', 'strict', 'step'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [{ tool: 'Timeline', steps: ['Watch the dispatch lines.'] }],
  versions: {
    same: 'useReducer and the reducer signature are unchanged.',
    source: 'https://react.dev/learn/extracting-state-logic-into-a-reducer',
  },
  review: [
    {
      snippet: 'const [state, dispatch] = useReducer(reducer, { status: "idle" });',
      question: 'What does dispatch do?',
      choices: ['It asks the reducer for the next state', 'It writes the state directly'],
      answer: 0,
      why: 'dispatch sends an action to the reducer, and the value it returns becomes the next state.',
    },
  ],
  learnMore: 'I am learning React (intermediate level). Explain useReducer and impossible states.',
  concepts: ['snapshot'],
  pitfalls: ['impossible-state-reachable'],
};
