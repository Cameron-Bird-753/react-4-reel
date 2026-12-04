// Lesson b03: JavaScript you will read in React code (docs/architecture/
// curriculum.md, beginner track, no lab; docs/architecture/lesson-spec.md
// sections 2 and 5). The demos live beside this file; `variants.ts` collects
// them so the "A function still uses an old value" Field Guide entry shows the
// same Good and Bad code.
import type { Lesson } from '../../../engine/types';
import { b03Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        React code is mostly ordinary JavaScript: small functions, lists built with
        filter and map, text built with template strings, and functions that remember
        the values around them. This page reads one small shop list and shows what a
        function remembers when it is made.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        Arrow functions, destructuring, spread and template literals are everyday
        JavaScript. A closure keeps the bindings of the scope where it was created, so
        a function created before a value changes can still read the old value.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <p>
        The Bad variant creates the label maker before the price changes. Its closure
        captured the old price, so the printed label still shows the old price even
        though the price on the object is now higher.
      </p>
    </div>
  );
}

export const b03Lesson: Lesson = {
  id: 'b03',
  track: 'beginner',
  lab: 'none',
  title: 'JS you will read: everyday JavaScript',
  plainGoal:
    'Read the everyday JavaScript inside a component, then watch a function print an old price because it kept an old value.',
  variants: b03Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Sources',
      steps: [
        'Open the browser DevTools and select the Sources tab.',
        'Set a breakpoint by clicking the line number inside the label maker, then click "Raise price, then print".',
      ],
    },
  ],
  versions: {
    same: 'This lesson is plain JavaScript, so it behaves the same in React 18 and 19.',
    source: 'https://react.dev/learn/javascript-in-jsx-with-curly-braces',
  },
  review: [
    {
      snippet: `const items = [{ name: 'Camp lamp', inStock: true }];
const labels = items.filter(({ inStock }) => inStock).map(({ name }) => \`\${name}\`);`,
      question: 'What does labels contain after these lines run?',
      choices: ['["Camp lamp"], because filter keeps the in-stock item and map turns it into a name', '[], because filter removes every item', '["Camp lamp", undefined], because map keeps the id'],
      answer: 0,
      why: 'filter keeps the items whose inStock is true, and map turns each kept item into the label text with a template string.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain the everyday JavaScript you read in React code: arrow functions, destructuring, spread, map and filter, template strings, modules and closures. I understand variables, objects and functions.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: [],
  pitfalls: ['function-shows-old-value'],
};
