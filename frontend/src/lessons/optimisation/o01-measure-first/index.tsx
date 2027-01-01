// Lesson o01: Measure first, then fix one thing (docs/architecture/visuals-spec.md section 3,
// docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11).
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { o01Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A tap drips and the water bill is high. You could put new seals on all taps, or you could first look which one drips. A slow page is the same: most parts cost nothing you could ever notice, and one part costs nearly everything.
      </p>
      <p>
        So measure before you change anything. In the demo each part of the page says how often it rendered and how long its work took on your machine. Type one letter, read the numbers, and you know where the time goes.
      </p>
      <p>
        The Good version puts memo on the chart and nowhere else. The first Bad version puts it on a small label: correct code, no effect. The second one speeds up a filter that was quick already. Both look like work on performance, and both leave the page as slow as it was.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The <Term id="render-cost">render cost</Term> of a component is the time of one render times the number of renders. Work on the biggest product. A 1 ms component that renders 50 times matters less than an 80 ms one that renders on each key, because the browser cannot draw the typed letter before the render is finished.
      </p>
      <p>
        <Term id="memo">memo</Term> compares the props and skips the component when all of them are equal. The comparison itself is tiny; it is never the reason a page is slow. The price of needless memo is different: more code to read, more ways to break it, and the belief that the page is now fast.
      </p>
      <p>
        The tool for real projects is <Term id="profiling">profiling</Term>: record one slow action in the React DevTools Profiler, sort by time, and start with the longest bar. Measure again after the change. Development builds are slower than production builds, so compare before and after in the same build, and check the real thing in production.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: memo on the cheap part</h3>
      <p>
        Choose this variant and type "que". The label stays at one render, and the chart counts up on each key with its whole cost. Nothing got faster, because the time was never spent in the label.
      </p>
      <h3>Bad: a guess instead of a measurement</h3>
      <p>
        Choose this variant and type "que". The line "Filter work" says under 1 ms (or very little), the line "Chart work" says much more. Here useMemo cannot even skip: the filter text is its dependency, and that changes on every key.
      </p>
    </div>
  );
}

export const o01Lesson: Lesson = {
  id: 'o01',
  track: 'optimisation',
  lab: 'dashboard',
  title: 'Measure first, then fix one thing',
  plainGoal: 'Find the one slow part of a page from numbers, fix only that, and see why memo in the wrong place changes nothing.',
  variants: o01Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'the costs on screen',
      steps: [
        'In the Good variant, type three letters: "Chart renders" stays at 1.',
        'In "memo on the cheap part", do the same: "Label renders" stays and "Chart renders" goes up by three.',
        'In "a guess instead of a measurement", compare "Filter work" with "Chart work".',
        'Use the counts on the page and not the Timeline: the Timeline does not list components in memo.',
        'These numbers are with StrictMode off. With it on, React renders twice in development and the counts double.',
      ],
    },
    {
      tool: 'React DevTools Profiler',
      steps: [
        'Record while you type one letter in a Bad variant.',
        'Open the Ranked view: the longest bar is the chart.',
        'Do the same in the Good variant: the chart is grey, or is not listed, because it did not render.',
      ],
    },
  ],
  versions: {
    same: 'Measuring and memo work the same in React 18 and 19. The React Compiler (version 1.0, for React 17 and later) can add memoisation for you; it does not tell you which part is slow.',
    source: ['https://react.dev/reference/react/memo', 'https://react.dev/reference/react/useMemo'],
  },
  review: [
    {
      snippet: `function Report({ rows }) {
  const title = useMemo(() => 'Report for ' + rows.length + ' rows', [rows.length]);
  const stats = calculateStats(rows); // 120 ms
  return <Summary title={title} stats={stats} />;
}`,
      question: 'The page is slow whenever the parent of Report renders. What would you change first?',
      choices: [
        'Add useCallback to the title',
        'Keep the result of calculateStats with useMemo and [rows], after checking that it is the slow part',
        'Wrap Summary in memo',
      ],
      answer: 1,
      why: 'The comment gives the measurement: calculateStats takes 120 ms. The useMemo on the title saves nothing. With [rows] the calculation runs only when the rows change, as long as the parent passes the same array.',
    },
    {
      snippet: `// "Performance: memo on all 40 components"
export const Icon = memo(IconBase);
export const Badge = memo(BadgeBase);
export const Divider = memo(DividerBase);
// ... 37 more`,
      question: 'A pull request adds memo to forty small components. What is the best question to ask?',
      choices: [
        'Why was memo not added to all the others too?',
        'Can we use useMemo instead?',
        'Which recording shows that these components are slow, and what did it look like after the change?',
      ],
      answer: 2,
      why: 'Without a measurement nobody knows whether anything got faster. Small components render in almost no time, so forty memos add code and may leave the slow part as it was.',
    },
  ],
  learnMore: `I am learning React (optimisation track). Explain how to find the slow part of a React page before optimising it. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (memo on cheap components, and useMemo on a calculation that was never slow), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['pure-render'],
  pitfalls: ['slow-although-memoised', 'typing-feels-slow'],
  troubleshooting: {
    order: 'Do one slow action, for example one key. Write down what each part cost. Change one thing. Do the same action again and compare.',
    hypothesis: '"The chart makes typing slow." Test it: take the chart out of the page for a moment. If typing is quick now, the idea is right.',
    prevent: 'Ask for a before and after measurement in each change that is called a performance fix.',
  },
};
