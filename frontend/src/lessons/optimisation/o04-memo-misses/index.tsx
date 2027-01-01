// Lesson o04: useMemo that never hits (docs/architecture/visuals-spec.md section 3,
// docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11).
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { o04Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        You work out a long sum and write the answer on a card, together with the numbers you used. Next time you look at the card first. Same numbers? Then take the answer. That is useMemo: one card, one answer.
      </p>
      <p>
        The card helps only if the numbers can ever be the same. In the first Bad version somebody writes the numbers on a new sheet each time and compares the sheets and not the numbers. So you calculate each time, and you also keep a card that is never used.
      </p>
      <p>
        The second Bad version hides an action in the sum: "and post the letter". If the card is right, the sum is skipped, and the letter is not posted. If React wants to check the sum, the letter is posted twice. Actions belong in the click, not in a calculation.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="use-memo">useMemo</Term> keeps one result together with its dependencies and compares them with Object.is. Objects, arrays and functions made in the component are new on each render, so they always miss. List the simple values inside them, make the object inside the factory, or move a constant object out of the component.
      </p>
      <p>
        There is only one slot: after A, B, A the second A is calculated again. React may also drop the kept result, for example when a component suspends on its first render. So useMemo is for speed only, and the code must be right without it.
      </p>
      <p>
        The function must be a <Term id="pure-function">pure function</Term>. React calls it while rendering, and twice in development with StrictMode. A <Term id="side-effect">side effect</Term> in it runs at times you do not control. Put it in the event handler, or in an effect when it has to follow the screen.
      </p>
      <p>
        The <a href="#/lesson/a03">React Compiler (a03)</a> adds much of this memoisation by itself when the code follows the rules of React. This app is built without it, so you see what each tool does.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: never a hit</h3>
      <p>
        Choose this variant and type "abc". "Calculations" goes up by three, and the list stays as it is. The result is right, so nobody notices: the memo is only for show. Use [order] and read order in the factory.
      </p>
      <h3>Bad: saving inside useMemo</h3>
      <p>
        Choose this variant. "Saves written" is already 1 (2 with StrictMode on) while "Save pressed" is 0. Press Save twice: pressed goes to 2, written does not change. Then choose "high" and save: now one is written. Move the write into the click handler.
      </p>
    </div>
  );
}

export const o04Lesson: Lesson = {
  id: 'o04',
  track: 'optimisation',
  lab: 'dashboard',
  title: 'useMemo that never hits',
  plainGoal: 'Check whether a useMemo ever gives back a kept result, and keep side effects out of it.',
  variants: o04Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'the calculation count on screen',
      steps: [
        'In the Good variant, type three letters: "Calculations" stays. Press the sort button: it goes up by one (by two with StrictMode on).',
        'In "never a hit", type three letters: it goes up on each one.',
        'These numbers are with StrictMode off. With it on, they are higher.',
      ],
    },
    {
      tool: 'a log in the factory',
      steps: [
        'In your own code, put console.log in the function of useMemo for a moment.',
        'Do something that has nothing to do with it. If the line appears, the memo missed. Log the dependencies too, to see which one is new.',
      ],
    },
    {
      tool: 'reading the code',
      steps: [
        'Look at each name in the dependency list and find where it is made.',
        'If that is an object, array or function literal in the component, the memo never hits.',
      ],
    },
  ],
  versions: {
    same: 'useMemo works the same in both. In React 19, StrictMode uses the result of the first of its two calls again when it renders the component a second time in development; in React 18 it calculated again.',
    source: ['https://react.dev/reference/react/useMemo', 'https://react.dev/blog/2024/04/25/react-19-upgrade-guide'],
  },
  review: [
    {
      snippet: `function Chart({ points, color }) {
  const style = { color, width: 2 };
  const path = useMemo(() => buildPath(points, style), [points, style]);
  return <path d={path} />;
}`,
      question: 'points is the same array on each render. Does useMemo save anything?',
      choices: [
        'No: style is a new object on each render, so it always misses',
        'Yes, because points is the same',
        'Yes, but only from the third render on',
      ],
      answer: 0,
      why: 'All dependencies must be equal. Make style inside the factory and list [points, color].',
    },
    {
      snippet: `const total = useMemo(() => {
  track('cart viewed');
  return items.reduce((sum, item) => sum + item.price, 0);
}, [items]);`,
      question: 'What is wrong here?',
      choices: [
        'The tracking is a side effect; it runs whenever React calculates, not when the cart is viewed',
        'reduce is not allowed in useMemo',
        'items should not be in the list',
      ],
      answer: 0,
      why: 'The factory must only calculate. With StrictMode the event is sent twice, and it is sent again after each change of the items. Send it from an effect or from the click that opens the cart.',
    },
  ],
  learnMore: `I am learning React (optimisation track). Explain why a useMemo may never return its kept result, and why it must be pure. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an object made during render in the dependency list, and a side effect inside useMemo), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity', 'pure-render'],
  pitfalls: ['usememo-recalculates', 'effect-for-a-calculation'],
  troubleshooting: {
    inspect: 'Count how often the factory runs while you do something unrelated.',
    hypothesis: '"One dependency is new each time." Take them out one at a time, or log each with Object.is against the last one.',
    prevent: 'Prefer simple values in dependency lists. Keep the factory free of anything but calculating.',
  },
};
