// Lesson b14: semantic HTML and accessibility (docs/architecture/
// lessons-m7-spec.md section b14 and section 0). Step 1 registers the lesson
// with its four variants; the full lesson text follows in step 2.
import type { Lesson } from '../../../engine/types';
import { b14Variants } from './variants';

function Plain() {
  return (
    <p>
      A door with a handle is easy to open: everyone can see how it works. A door
      with a hidden button that only the mouse can press leaves keyboard users
      outside. A real button is the handle; a div with onClick is the hidden
      button.
    </p>
  );
}

function Technical() {
  return (
    <p>
      A real button carries its role, its place in the Tab order and its Enter
      and Space behaviour by itself. A div with onClick carries none of them.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      The Bad demos put the click handler on a div or an anchor and remove the
      focus outline, so keyboard and screen-reader users cannot reach or
      understand the control.
    </p>
  );
}

export const b14Lesson: Lesson = {
  id: 'b14',
  track: 'beginner',
  lab: 'shop',
  title: 'Semantic HTML and accessibility: div vs button',
  plainGoal:
    'Tab through a shop with real buttons, labels and links, then see how a div with onClick, a half-fix with tabIndex and a link without href leave keyboard and screen-reader users behind.',
  variants: b14Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Tab through the demo',
      steps: ['Open each variant and press Tab from the top of the demo.'],
    },
  ],
  versions: {
    same: 'Semantic HTML and the accessibility tree are browser features in both React 18 and 19; React renders the element you write, and the browser supplies the role, focus and keyboard behaviour.',
    source: 'https://react.dev/learn/writing-markup-with-jsx',
  },
  review: [
    {
      snippet: `function Add() {
  return <div onClick={addOne}>Add to cart</div>;
}`,
      question: 'Why can a keyboard user not add an item?',
      choices: [
        'The div has no button role, no tab stop and no key handling',
        'The handler needs to be async',
        'The text must be inside a <span>',
      ],
      answer: 0,
      why: 'A div has none of the button behaviour; use <button type="button"> instead.',
    },
    {
      snippet: `function Add() {
  return <a onClick={addOne} style={{ outline: 'none' }}>Add to cart</a>;
}`,
      question: 'What is missing for keyboard and screen-reader users?',
      choices: [
        'The anchor needs an href or should be a button, and the outline must stay visible',
        'The anchor needs a key prop',
        'The anchor needs an aria-live attribute',
      ],
      answer: 0,
      why: 'An anchor without href is not a link and is not focusable; reach for a button when the action is not navigation.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain semantic HTML and accessibility, starting with div vs button. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a div with onClick, and an anchor without href), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['semantic-dom'],
  pitfalls: ['cant-reach-with-tab'],
};
