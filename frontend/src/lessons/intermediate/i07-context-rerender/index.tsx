// Lesson i07: Context over-rendering. The lesson text is written in step 2
// (docs/architecture/lessons-m14-spec.md section i07); this placeholder keeps
// the registry valid while the demos land.
import type { Lesson } from '../../../engine/types';
import { i07Variants } from './variants';

function Placeholder() {
  return <p>The i07 lesson text is written in step 2.</p>;
}

export const i07Lesson: Lesson = {
  id: 'i07',
  track: 'intermediate',
  lab: 'chat',
  title: 'Context over-rendering',
  plainGoal:
    'Split a context so a value that changes often re-renders only the components that read it, and keep the values consumers read stable.',
  variants: i07Variants,
  controls: ['mount', 'strict'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [
    {
      tool: 'React DevTools (Highlight updates)',
      steps: ['Type in the demo and watch which components are outlined.'],
    },
  ],
  versions: {
    same: 'Context propagation and reference comparison of the value are unchanged between React 18 and 19.',
    source:
      'https://react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions',
  },
  review: [
    {
      snippet: 'const value = { user, draft, setDraft };',
      question: 'Why does every consumer re-render after a keystroke?',
      choices: [
        'The value is a new object every render, so React sees a change',
        'setDraft is a new function every render',
      ],
      answer: 0,
      why: 'React compares the context value by identity; a new object counts as a change.',
    },
  ],
  learnMore:
    'I am learning React (intermediate level). Explain why context values cause re-renders and how to split them.',
  concepts: ['identity'],
  pitfalls: ['everything-rerenders-when-typing'],
};
