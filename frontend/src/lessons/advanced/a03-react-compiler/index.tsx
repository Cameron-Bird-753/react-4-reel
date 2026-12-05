// Lesson a03: React Compiler (docs/architecture/lessons-m15-spec.md section 0
// and section a03, docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and
// 11). Step 1 registers the lesson and its demos; the full lesson text is added
// in step 2.
import type { Lesson } from '../../../engine/types';
import { a03Variants } from './variants';

function Plain() {
  return <p>The lesson text is added in step 2.</p>;
}

function Technical() {
  return <p>The technical text is added in step 2.</p>;
}

function WhatBreaks() {
  return <p>The per-variant explanations are added in step 2.</p>;
}

export const a03Lesson: Lesson = {
  id: 'a03',
  track: 'advanced',
  lab: 'dashboard',
  title: 'React Compiler',
  plainGoal:
    'See the grid from a02 memoised by hand, then meet the compiler that would insert that memoisation automatically and the rules a component must follow before it can be cached.',
  variants: a03Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'ESLint',
      steps: ['Look at the render body of the Bad variant and find the rules it breaks.'],
    },
  ],
  versions: {
    same: 'The compiler is an opt-in build step; memo, useMemo and useCallback behave the same in React 18 and 19.',
    source: 'https://react.dev/learn/react-compiler',
  },
  review: [
    {
      snippet: 'function Card({ item }: { item: { visits: number } }) {\n  item.visits += 1;\n  return <p>{item.visits}</p>;\n}',
      question: 'What is wrong with this render?',
      choices: [
        'It writes to a prop during render, so the compiler cannot cache it',
        'Nothing; the compiler will fix it',
        'It needs useMemo',
      ],
      answer: 0,
      why: 'A render must only read its inputs. Writing to a prop is a Rules of React break.',
    },
  ],
  learnMore: 'I am learning React (advanced level). Explain React Compiler and the Rules of React it depends on.',
  concepts: ['pure-render'],
  pitfalls: [],
};
