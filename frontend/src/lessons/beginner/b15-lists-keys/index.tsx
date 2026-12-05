// Lesson b15: lists and keys (docs/architecture/lessons-m7-spec.md section b15
// and section 0). Step 1 registers the lesson with its four variants; the full
// lesson text follows in step 2.
import type { Lesson } from '../../../engine/types';
import { b15Variants } from './variants';

function Plain() {
  return (
    <p>
      A cloakroom where every coat gets a name tag keeps each coat with its
      owner. A cloakroom that numbers the hooks instead keeps the number when
      the coats move, so one coat&apos;s note ends up with another coat.
    </p>
  );
}

function Technical() {
  return (
    <p>
      A list rendered with map needs a key on each item: React uses it to match
      the old row to the new row. The index is not an identity, and a random
      value is a new identity on every render.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      Index keys keep a note at its old position, random keys rebuild every row,
      and a missing key makes React warn and fall back to the position.
    </p>
  );
}

export const b15Lesson: Lesson = {
  id: 'b15',
  track: 'beginner',
  lab: 'shop',
  title: 'Lists and keys',
  plainGoal:
    'Type a note in a product row, then sort and delete rows: with a product key the note stays with its product, while index keys, random keys and a missing key put it in the wrong row or throw the rows away.',
  variants: b15Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'DOM panel',
      steps: ['Watch which rows flash when the list changes.'],
    },
  ],
  versions: {
    same: 'Keys work the same in React 18 and 19: a key is the identity React uses to match the items of a list from one render to the next.',
    source: 'https://react.dev/learn/rendering-lists',
  },
  review: [
    {
      snippet: `function Notes() {
  return (
    <ul>
      {products.map((product, index) => (
        <li key={index}>
          <input defaultValue="" />
        </li>
      ))}
    </ul>
  );
}`,
      question: 'What happens to the typed text when the products are sorted?',
      choices: [
        'The text stays at its old position and appears under another product',
        'The text follows the product because the index is the identity',
        'Nothing happens, because the input is uncontrolled',
      ],
      answer: 0,
      why: 'Index keys identify a row by position, so React reuses the row at that position for the product that moves there; the key must be the product id.',
    },
    {
      snippet: `function Notes() {
  return (
    <ul>
      {products.map((product) => (
        <li key={Math.random()}>
          <input defaultValue={product.note} />
        </li>
      ))}
    </ul>
  );
}`,
      question: 'Why does the input lose focus while the learner types?',
      choices: [
        'Each render gives the row a new key, so React removes it and builds a new one',
        'The input needs a value prop to keep focus',
        'The list needs an index in the map callback',
      ],
      answer: 0,
      why: 'A random key is a new identity on every render: React cannot match the old row to the new one and replaces the whole row, so the focused input is gone.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain lists and keys. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (index keys, and random or missing keys), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: [
    'typed-text-jumps-row',
    'missing-key-warning',
    'duplicate-key-items-vanish',
    'whole-list-flashes',
    'state-leaks-wrong-item',
  ],
};
