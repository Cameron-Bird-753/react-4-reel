// Lesson r08: Reading diffs and pull requests (docs/architecture/curriculum.md,
// Reading & Reviewing track; docs/architecture/lessons-m11-spec.md section r08).
// Step 1 registers the demo lesson so the page and the registry build; step 2
// fills the lesson text in the sections lesson-spec.md asks for.
import type { Lesson } from '../../../engine/types';
import { r08Variants } from './variants';

function Plain() {
  return (
    <p>
      A diff lists what changed between two versions of the code. Read it for behaviour,
      not for style.
    </p>
  );
}

function Technical() {
  return (
    <p>
      Read a pull request as a list of behaviour changes: a new effect needs a cleanup, a
      new state value needs one owner, a key change needs identity, and a new dependency
      needs a correct dependency list.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      The Bad variant hides an interval without cleanup and an index key under a rename
      and a refactor.
    </p>
  );
}

export const r08Lesson: Lesson = {
  id: 'r08',
  track: 'reading',
  lab: 'chat',
  title: 'Reading diffs and pull requests',
  plainGoal:
    'Read a React diff by behaviour - effects, state, keys and dependencies - so a change that looks like a rename cannot hide a bug.',
  variants: r08Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'The diff, read by behaviour before style',
      steps: [
        'Read each hunk and name what changed in behaviour, not only what changed in naming or formatting.',
        'For every added effect, find its cleanup; for every new state value, find its owner; for every key, ask what identity it carries; for every dependency list, ask whether it matches the values the effect reads.',
        'Run the branch and watch the panels to confirm what the diff suggests.',
      ],
    },
  ],
  versions: {
    same: 'Reading a diff is the same in React 18 and 19: a unified diff is a text format, and the behaviour questions do not depend on a version API. React\'s Thinking in React page describes the top-down reading the review uses.',
    source: 'https://react.dev/learn/thinking-in-react',
  },
  review: [
    {
      snippet: `useEffect(() => {
  setInterval(refreshPresence, 5000);
}, []);`,
      question: 'What does this added effect miss, and what would you comment?',
      choices: [
        'A cleanup that clears the interval; without it every mount adds a timer that outlives the component',
        'A dependency on refreshPresence; with it the effect would run once',
      ],
      answer: 0,
      why: 'The effect starts an interval and returns nothing, so the timer is never cleared. One review comment asks for the cleanup and names the leak the panels would show.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read a React diff or pull request by behaviour. I understand function components, props, state, effects, keys and dependency arrays.
1. Explain it in plain language first, then technically.
2. Show a good diff and 2 diffs that look like renames but change behaviour.
3. Show how I would confirm the change by running the branch and watching the panels.
4. Note anything that differs between React 18 and 19.
5. Give me a short diff to review with a hidden behaviour change, and wait for my answer.`,
  concepts: ['ownership', 'identity', 'effects-sync'],
  pitfalls: [],
};
