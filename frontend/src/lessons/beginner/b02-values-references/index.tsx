// Lesson b02: JS: values, references, copying (docs/architecture/curriculum.md,
// beginner track, no lab; docs/architecture/lesson-spec.md sections 2 and 5).
// The demos live beside this file; `variants.ts` collects them so the
// "Changing a copy also changes the original" Field Guide entry shows the same
// Good and same-object code.
import type { Lesson } from '../../../engine/types';
import { b02Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A box can hold a number, and then the box holds the number itself. A box can
        also hold a team card, and then the box holds a way to find the card, not the
        card itself. Two boxes can hold the same way to the same card. This page shows
        what that means when you copy a card, and when you ask whether two cards are
        the same.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        Primitives are copied by value; objects and arrays are copied by reference.
        Strict equality on objects asks whether two names point at the same object.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <p>
        The Bad variants show two ways to keep sharing the original: assigning the
        reference, and spreading only the top level.
      </p>
    </div>
  );
}

export const b02Lesson: Lesson = {
  id: 'b02',
  track: 'beginner',
  lab: 'none',
  title: 'JS: values, references, copying',
  plainGoal:
    'Copy an object the right way, then watch two Bad copies change the original behind your back.',
  variants: b02Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Console',
      steps: ['Log the original and the copy, then compare them with ===.'],
    },
  ],
  versions: {
    same: 'Copying values is plain JavaScript; React 18 and 19 both expect a new object for a state update.',
    source: 'https://react.dev/learn/updating-objects-in-state',
  },
  review: [
    {
      snippet: `const original = { title: 'Dawn Watch' };
const copy = original;
copy.title = 'Night Watch';`,
      question: 'What does original.title show after these lines run?',
      choices: ['Night Watch, because copy is a second name for the same object', 'Dawn Watch, because copy is a new object'],
      answer: 0,
      why: 'Assignment copies the reference, so original and copy name one object; changing it through copy changes what original shows too.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain values, references and copying in plain JavaScript. I understand variables, objects and arrays.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: ['copy-changes-original'],
};
