// Lesson a12 (step 1 skeleton): the demos, variants and registry entry land
// first; the lesson text follows in step 2 (docs/architecture/
// lessons-m16-spec.md section 0 and section a12).
import type { Lesson } from '../../../engine/types';
import { a12Variants } from './variants';

function Pending() {
  return <p>Lesson text follows in the next step.</p>;
}

export const a12Lesson: Lesson = {
  id: 'a12',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Advanced capstone: review the Dashboard',
  plainGoal:
    'Review a small Ops Dashboard and find the mistakes the advanced track taught, then write one review comment with a severity for each.',
  variants: a12Variants,
  controls: ['mount', 'strict', 'slowNetwork', 'step'],
  Plain: Pending,
  Technical: Pending,
  whatBreaks: Pending,
  spotIt: [{ tool: 'the seven troubleshooting steps', steps: ['Work one seeded bug at a time.'] }],
  versions: {
    same: 'The review method in this capstone is the same in React 18 and React 19: the seeded mistakes are not version-specific.',
    source: 'https://react.dev/learn',
  },
  review: [
    {
      snippet: 'useEffect(() => { sendEvent(); }, []);',
      question: 'What does StrictMode show about this effect?',
      choices: ['It runs twice in development', 'It never runs', 'It cancels itself'],
      answer: 0,
      why: 'StrictMode runs setup and cleanup twice to surface non-idempotent effects.',
    },
  ],
  learnMore:
    'I am learning React (advanced level). Explain how to review a small React dashboard for bugs, one finding at a time.',
  concepts: [
    'ownership',
    'data-flow',
    'pure-render',
    'snapshot',
    'identity',
    'effects-sync',
    'async-order',
    'semantic-dom',
  ],
  pitfalls: [
    'memo-does-not-help',
    'typing-feels-slow',
    'suspends-forever',
    'optimistic-not-rolled-back',
    'widgets-disagree-mid-update',
    'screen-reader-says-nothing',
    'input-without-label',
    'analytics-sent-twice',
  ],
};
