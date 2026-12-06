// Lesson a11 (step 1 skeleton): the demos, variants and registry entry land
// first; the lesson text follows in step 2 (docs/architecture/
// lessons-m16-spec.md section 0 and section a11).
import type { Lesson } from '../../../engine/types';
import { a11Variants } from './variants';

function Pending() {
  return <p>Lesson text follows in the next step.</p>;
}

export const a11Lesson: Lesson = {
  id: 'a11',
  track: 'advanced',
  lab: 'dashboard',
  title: 'StrictMode deep dive and 18 -> 19 migration traps',
  plainGoal:
    'Make an effect idempotent so StrictMode can run it twice without sending the same analytics event twice, and move the React 18 APIs React 19 removed or ignores to their replacements.',
  variants: a11Variants,
  controls: ['mount', 'strict'],
  Plain: Pending,
  Technical: Pending,
  whatBreaks: Pending,
  spotIt: [{ tool: 'StrictMode on/off', steps: ['Watch what changes when it runs twice.'] }],
  versions: {
    same: 'StrictMode runs effect setup, cleanup and setup again in development in both React 18 and React 19.',
    source: 'https://react.dev/reference/react/StrictMode',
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
    'I am learning React (advanced level). Explain StrictMode and the React 18 to 19 migration traps.',
  concepts: ['effects-sync'],
  pitfalls: [
    'analytics-sent-twice',
    'effects-run-twice-after-upgrade',
    'render-is-not-a-function',
    'proptypes-defaultprops-ignored',
  ],
};
