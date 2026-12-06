// Lesson a08: External stores and useSyncExternalStore (docs/architecture/
// lessons-m16-spec.md section 0 and section a08). Step 1 registers the lesson
// with its demos and variants; the full lesson text is written in step 2.
import type { Lesson } from '../../../engine/types';
import { a08Variants } from './variants';

function Plain() {
  return (
    <p>
      Several dashboard widgets read the same live number. When each widget
      keeps its own copy, a fast update can leave two widgets showing different
      numbers for a moment. A shared store that every widget reads at the same
      time keeps them in step.
    </p>
  );
}

function Technical() {
  return (
    <p>
      A tiny external store exposes subscribe and getSnapshot. React reads it
      through useSyncExternalStore, which re-reads the snapshot before a commit
      and re-renders if it changed. getSnapshot must return the same object
      until the store really changes, or React warns and re-renders for ever.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      Copying the store into state in an effect lets two widgets show different
      values in one commit; returning a new object from getSnapshot makes React
      re-render without end.
    </p>
  );
}

export const a08Lesson: Lesson = {
  id: 'a08',
  track: 'advanced',
  lab: 'dashboard',
  title: 'External stores and useSyncExternalStore',
  plainGoal:
    'Read one live metrics store from several dashboard widgets with useSyncExternalStore, then see how per-widget copies tear a commit and how a new object on every getSnapshot call re-renders for ever.',
  variants: a08Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline',
      steps: [
        'Press the burst button in the Good variant and read the commit lines: both widgets change in the same commit.',
        'In the effect-copy variant one commit shows the new number next to the old one.',
      ],
    },
  ],
  versions: {
    same: 'useSyncExternalStore reads an external store in both versions and checks the snapshot again before committing, so a component never renders a value that is already out of date at the commit.',
    source: 'https://react.dev/reference/react/useSyncExternalStore',
  },
  review: [
    {
      snippet: 'const snapshot = useSyncExternalStore(subscribe, () => ({ jobs: 12 }));',
      question: 'What goes wrong when getSnapshot builds a new object on every call?',
      choices: [
        'React cannot tell an unchanged store from a changed one, so it warns and re-renders for ever',
        'The subscription is never set up',
        'The component renders only once',
      ],
      answer: 0,
      why: 'React compares snapshots with Object.is; a new object each call always differs, so React keeps re-rendering.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain external stores and useSyncExternalStore. I understand components, props, state, effects and the commit phase.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership'],
  pitfalls: ['widgets-disagree-mid-update'],
};
