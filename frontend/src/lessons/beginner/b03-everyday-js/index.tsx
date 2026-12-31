// Lesson b03: JavaScript you will read in React code (docs/architecture/
// curriculum.md, beginner track, no lab; docs/architecture/lesson-spec.md
// sections 2 and 5). The demos live beside this file; `variants.ts` collects
// them so the "A function still uses an old value" Field Guide entry shows the
// same Good and Bad code.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { b03Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Most of a React component is ordinary JavaScript. The demo below is a small,
        made-up shop list with two buttons. The first button builds label lines for the
        items that are in stock. The second raises the price of one item and then
        prints its label. Both buttons are plain JavaScript; nothing here is a React
        feature.
      </p>
      <p>
        An <strong>arrow function</strong> is a short way to write a function. The part
        after the arrow runs when the function is called:
      </p>
      <pre>
        <code>{'const double = (n) => n * 2;'}</code>
      </pre>
      <p>
        <strong>Destructuring</strong> opens an object (or an array) and takes the parts
        you need out into names:
      </p>
      <pre>
        <code>{'const { name, price } = item;'}</code>
      </pre>
      <p>
        <strong>Spread</strong> copies the fields of an object into a new object. Fields
        written after the spread win, so this makes a copy with a new price:
      </p>
      <pre>
        <code>{'const raised = { ...mug, price: 17 };'}</code>
      </pre>
      <p>
        A <strong>list</strong> is usually built with two steps: <code>filter</code>{' '}
        keeps the items that pass a test, and <code>map</code> turns each kept item into
        something else. In the Good demo, <code>filter</code> keeps in-stock items and{' '}
        <code>map</code> turns each one into a line of text.
      </p>
      <p>
        A <strong>template literal</strong> is text written with backticks. The holes
        between <code>{'${'}</code> and <code>{'}'}</code> are filled by values when the
        line runs, so the same text can name different items:
      </p>
      <pre>
        <code>{'`${name}: ${price} coins`'}</code>
      </pre>
      <p>
        A <strong>module</strong> is one file of code. <code>import</code> brings a name
        from another file into this one, so the component can use it:
      </p>
      <pre>
        <code>{"import { useState } from '@lab/react';"}</code>
      </pre>
      <p>
        A <strong>closure</strong> is a function that carries a backpack of the
        variables around it when it was made. Whenever the function runs, it opens the
        same backpack. The label maker in the demo is a closure: it carries the item it
        was made with.
      </p>
      <p>
        A <strong>stale closure</strong> is a closure whose backpack still holds an old
        value. In the Bad demo the label maker is made before the price change, so its
        backpack holds the old price. Raise the price, print the label, and the label
        still says the old price while the price itself has gone up.
      </p>
      <p>
        <strong>Scope</strong> is the part of the code where a name can be seen. The
        label maker can see the names around it (that is what its backpack holds), but
        code outside cannot see names inside it.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The demo file is one <Term id="module">module</Term>. Its first line imports{' '}
        <code>useState</code>; the component <code>PriceTags</code> and the{' '}
        <code>ITEMS</code> array are top-level bindings of that module.
      </p>
      <p>
        <code>showLabels</code> uses an <Term id="arrow-function">arrow function</Term>{' '}
        in <code>filter</code> and <code>map</code>, and <Term id="destructuring">destructuring</Term>{' '}
        to read only the fields it needs (<code>{'({ inStock })'}</code>, then{' '}
        <code>{'({ name, price })'}</code>). Each kept item becomes a{' '}
        <Term id="template-literal">template literal</Term> line, and <code>join</code>{' '}
        glues the lines with newlines.
      </p>
      <p>
        <code>raisePriceThenPrint</code> copies the item with{' '}
        <Term id="spread">spread</Term> and a new <code>price</code> property. In the
        Good file the label maker is created after that copy, so the function&apos;s{' '}
        <Term id="closure">closure</Term> captures the raised object and reads its
        current price when the function is called.
      </p>
      <p>
        In the Bad file the label maker is created before the price change, and its{' '}
        <Term id="scope">scope</Term> holds the destructured <code>name</code> and{' '}
        <code>price</code> constants. Assignment copies a string and a number by value,
        so the closure keeps those old values: a{' '}
        <Term id="stale-closure">stale closure</Term>. Later, React&apos;s render
        snapshots make the same pattern easy to create with state and props; the fix is
        the same - pass the current value in when calling, or create the function after
        the change.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: old price from a closure</h3>
      <p>
        Select the Bad variant and click &quot;Raise price, then print&quot;. The first
        line says <code>label: River mug: 12 coins</code>, and the second line says{' '}
        <code>price now: 17</code>. The price on the object went up, but the label still
        shows the old price.
      </p>
      <p>
        Why: the label maker was created before the raise, and it captured{' '}
        <code>{'{ name, price }'}</code> with <code>price</code> equal to 12. The
        closure keeps that value in its backpack, so calling it later still prints 12.
        The object&apos;s <code>price</code> property is now 17, but nothing in the
        function reads it at call time.
      </p>
      <p>
        The Good variant fixes it by creating the label maker after the raise, so its
        closure carries the raised object. Passing the current price in when calling the
        function is the other fix.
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
    'Read the everyday JavaScript inside a component, then watch a function print an old price because its closure kept an old value.',
  variants: b03Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Sources',
      steps: [
        'Open the browser DevTools and select the Sources tab, then open the Bad file (stale-closure.bad.tsx).',
        'Set a breakpoint on the line that builds the label from name and price: click its line number, then turn on the second inline marker, just before the backtick, and turn the first one off. A plain line breakpoint pauses when the label maker is created, not inside it.',
        'Select the Bad variant and click "Raise price, then print"; the browser pauses inside the label maker.',
        'Read the Scope pane and open its "Closure" section: it shows the captured name and the old price, 12, while the object price is already 17.',
      ],
    },
    {
      tool: 'Console (this demo)',
      steps: [
        'Compare the two output lines of "Raise price, then print": label: River mug: 12 coins against price now: 17.',
        'The difference is the captured value: the label line comes from the closure, the price line comes from the object after the raise.',
        'In the Console, repeat the pattern by hand: const mug = { price: 12 }; const { price } = mug; const label = () => price; mug.price = 17; then label() still returns 12.',
      ],
    },
  ],
  versions: {
    same: 'Arrow functions, destructuring, spread, template literals, modules and closures are plain JavaScript, not React APIs, so React 18 and 19 behave the same here. A stale closure can appear in both versions; later lessons show how React render snapshots make it easy to create one with state and props.',
    source: 'https://react.dev/learn/javascript-in-jsx-with-curly-braces',
  },
  review: [
    {
      snippet: `const items = [
  { name: 'Camp lamp', price: 24, inStock: true },
  { name: 'River mug', price: 12, inStock: false },
];
const labels = items
  .filter(({ inStock }) => inStock)
  .map(({ name, price }) => \`\${name}: \${price} coins\`);`,
      question: 'What does labels contain after these lines run?',
      choices: [
        '["Camp lamp: 24 coins"], because filter keeps only the in-stock item and map turns it into a line',
        '["Camp lamp: 24 coins", "River mug: 12 coins"], because map labels every item',
        '[], because River mug is out of stock and filter removes the whole list',
      ],
      answer: 0,
      why: 'filter keeps the items whose inStock is true, so only Camp lamp survives; map then destructures name and price and builds one template-string line for it.',
    },
    {
      snippet: `const mug = { name: 'River mug', price: 12 };
const { price } = mug;
const makeLabel = () => \`\${price} coins\`;
mug.price = 17;
console.log(makeLabel());`,
      question: 'What does the Console show for makeLabel()?',
      choices: [
        '12 coins, because the closure kept the price it captured before the change',
        '17 coins, because the function reads mug.price when it is called',
        'undefined, because price is no longer part of mug',
      ],
      answer: 0,
      why: 'Destructuring copied the number 12 into the price constant. The closure carries that constant, so changing mug.price afterwards does not change what the function prints.',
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
  troubleshooting: {
    describe:
      'Expected: after "Raise price, then print" the label shows the raised price (17 coins). Actual: on the Bad variant the label shows the old price (12 coins) while the next line says the price is now 17.',
    locate:
      'The second <pre> in the demo; the label line comes from makeLabel in stale-closure.bad.tsx, the "price now" line comes from the object itself.',
    inspect:
      'At a breakpoint inside makeLabel, the Scope pane\'s "Closure" section shows the captured name and price (12), while mug.price is 17. In the Good file the same breakpoint shows the raised object.',
    order:
      'The Bad file creates makeLabel before mug.price changes; the change runs afterwards, so the closure never sees it. The Good file builds the raised object first and creates makeLabel afterwards.',
    hypothesis:
      'If the label differs from the object price, the function captured an old value. Create the label maker after the change (or pass the current price in when calling it), then click again.',
    prevent:
      'Assert the printed label equals the current price in a demo test, and read the Scope pane\'s Closure section whenever a function seems to use an old value.',
  },
};
