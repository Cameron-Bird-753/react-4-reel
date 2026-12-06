// Lesson r07: Reading tests (docs/architecture/curriculum.md, Reading &
// Reviewing track; docs/architecture/lessons-m11-spec.md section r07). Step 1
// registers the demo lesson so the page and the registry build; step 2 fills
// the lesson text in the sections lesson-spec.md asks for.
import type { Lesson } from '../../../engine/types';
import { r07Variants } from './variants';

function Plain() {
  return (
    <p>
      A test that passes only tells you what it checked. This lesson reads the test beside
      the component it checks.
    </p>
  );
}

function Technical() {
  return (
    <p>
      Read a test as evidence: what it queries, how it acts, and what it asserts about the
      screen.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      The Bad variant passes while the component is broken, because its assertions never
      check what the user sees.
    </p>
  );
}

export const r07Lesson: Lesson = {
  id: 'r07',
  track: 'reading',
  lab: 'shop',
  title: 'Reading tests',
  plainGoal:
    'Read a React Testing Library test as evidence about behaviour, so a test that passes but proves nothing is visible.',
  variants: r07Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'The test run after a deliberate break (mutation)',
      steps: [
        'Break one line of the component on purpose and run the suite.',
        'Read which tests fail: a behaviour with no failing test is not covered.',
        'Revert the break and run the suite again.',
      ],
    },
  ],
  versions: {
    same: 'Reading a test is the same in React 18 and 19: Testing Library wraps the render and the events in act, so the assertions read the screen after React has applied the change. react.dev documents act on the linked page.',
    source: 'https://react.dev/reference/react/act',
  },
  review: [
    {
      snippet: `fireEvent.click(screen.getByTestId('add-button'));
expect(onAdd).toHaveBeenCalled();`,
      question: 'What does this test check, and what does it leave untested?',
      choices: [
        'It checks that a mock was called; it never checks the count or the total the user sees',
        'It checks the count and the total on screen after the click',
      ],
      answer: 0,
      why: 'The assertion is about the mock the test created, not about the screen, so a component that never updates the cart still passes.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read a React Testing Library test as evidence about behaviour. I understand function components, props, state, JSX and the DOM.
1. Explain it in plain language first, then technically.
2. Show a good test and 2 common tests that pass without proving the behaviour.
3. Show how I would run the test after deliberately breaking the component.
4. Note anything that differs between React 18 and 19.
5. Give me a short test to review with a hidden missing assertion, and wait for my answer.`,
  concepts: ['semantic-dom'],
  pitfalls: ['test-passes-tests-nothing'],
};
