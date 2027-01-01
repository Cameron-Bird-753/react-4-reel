// Lesson o06: Long lists: render what can be seen (docs/architecture/visuals-spec.md section 3,
// docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11).
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { o06Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        You want to read a long book roll. You do not unroll all of it on the floor. You hold a piece in front of you, and while you read, one side rolls up and the other one opens. The roll is as long as before, but on your table there is only one page.
      </p>
      <p>
        A list on the screen can work like that. The screen shows eight rows, so the page needs about a dozen. Empty space above and below makes the scroll bar look as if all rows were there.
      </p>
      <p>
        memo is a different help. It says: "this row is as before, leave it." That saves work when something else on the page changes. But the first time no row was there before, and all of them stay in the page and take up memory.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="virtualisation">Virtualisation</Term> (also called windowing) renders the slice of the list that is near the visible area. The good demo needs rows of a fixed height: the first row is scrollTop divided by the height. Rows of different heights need measuring, and that is where people use a library.
      </p>
      <p>
        The costs of a long list come at three times: making and comparing the elements on each render (memo helps), the first render (only fewer rows help), and the size of the page for the browser: layout, style and memory (only fewer rows help, too). In the demos count the rows; the lab adds its own work to each component, so times would mislead here.
      </p>
      <p>
        Windowing has a price: find in page does not see missing rows, keyboard focus is lost when a focused row leaves, and a screen reader needs aria-setsize and aria-posinset. For a few hundred simple rows, show them all. Pages of results or a better filter often serve people better than an endless list. If typing is slow because of the list, a transition (lesson a05) keeps the input quick, but makes the list no smaller.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: every row</h3>
      <p>
        Choose this variant and type "abc". "Rows made so far" goes up by 1,500 with each letter. None of these rows changed.
      </p>
      <h3>Bad: memo on each row</h3>
      <p>
        Choose this variant and type "abc". All rows stay at 1x: that part is solved. Press Show again: 1,500 first renders more. "Rows in the page" says 1,500 all the time.
      </p>
    </div>
  );
}

export const o06Lesson: Lesson = {
  id: 'o06',
  track: 'optimisation',
  lab: 'dashboard',
  title: 'Long lists: render what can be seen',
  plainGoal: 'See what memo can and cannot do for a list of 1,500 rows, and how rendering only the visible rows solves the rest.',
  variants: o06Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'the counts on screen',
      steps: [
        'Compare "Rows in the page" in the three variants.',
        'Type three letters in "every row" and read "Rows made so far".',
        'Use the counts on the page and not the Timeline: the Timeline does not list components in memo.',
        'These numbers are with StrictMode off. With it on, React renders twice in development and the counts double.',
      ],
    },
    {
      tool: 'the Elements panel',
      steps: [
        'Open the list in the Elements panel of the browser.',
        'In the Good variant scroll the log: the list items change, and there are never more than about 15.',
      ],
    },
    {
      tool: 'React DevTools Profiler',
      steps: [
        'Record Show again in "memo on each row". The commit has every row in it.',
      ],
    },
  ],
  versions: {
    same: 'Lists, keys and memo work the same in React 18 and 19. React has no windowing built in; it is your own code or a library.',
    source: ['https://react.dev/reference/react/memo', 'https://react.dev/learn/rendering-lists'],
  },
  review: [
    {
      snippet: `const Row = memo(RowBase);

function Orders({ orders }) { // 20,000 orders
  return <ul>{orders.map((o) => <Row key={o.id} order={o} />)}</ul>;
}`,
      question: 'Opening this page takes several seconds. The team added memo and nothing changed. Why?',
      choices: [
        'The slow part is the first render, and memo can only skip later ones',
        'The key should be the index',
        'memo needs useCallback to work',
      ],
      answer: 0,
      why: 'All 20,000 rows are made when the page opens. Show fewer: pages, a filter first, or windowing.',
    },
    {
      snippet: `const first = Math.floor(scrollTop / 28);
const visible = rows.slice(first, first + 10);
return (
  <ul>
    {visible.map((row, index) => <LogRow key={index} row={row} />)}
  </ul>
);`,
      question: 'This window works, but text selected or typed in a row jumps while scrolling. What is wrong?',
      choices: [
        'The key is the place in the window, so React uses the same row again for other data; use row.id',
        'slice changes the original list',
        'ten rows are not enough',
      ],
      answer: 0,
      why: 'While scrolling, place 0 holds another row each time. With row.id as the key, each row keeps its own state for as long as it is there.',
    },
  ],
  learnMore: `I am learning React (optimisation track). Explain how to keep a list of thousands of rows fast in React. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (rendering all rows each time, and memo on each row as the only measure), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity', 'semantic-dom'],
  pitfalls: ['huge-list-slow', 'typing-feels-slow'],
  troubleshooting: {
    order: 'Look at the first show and at later updates separately. They have different causes and different fixes.',
    hypothesis: '"There are too many rows." Test it: use rows.slice(0, 50). If the page is quick now, show fewer rows.',
    prevent: 'Ask early how long a list can get in real use, and test with that many rows.',
  },
};
