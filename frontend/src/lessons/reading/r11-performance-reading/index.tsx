// Lesson r11: Performance reading
// (docs/architecture/curriculum.md, Reading & Reviewing track;
// docs/architecture/lessons-m11-spec.md section r11). Step 1 registers the demo
// lesson so the page and the registry build; step 2 fills the lesson text in
// the sections lesson-spec.md asks for.
import type { Lesson } from '../../../engine/types';
import { r11Variants } from './variants';

function Plain() {
  return (
    <p>
      Read a component before running it: list size, work done while it renders, whether
      its props keep their identity, whether a context value is rebuilt, and whether
      effects set more state. Then check your estimate against the live counter.
    </p>
  );
}

function Technical() {
  return (
    <p>
      Render cost is the work React does each time it calls a component. Read the hot path
      of an action: the list it walks, the work in render, the props that break memo, the
      context value that changes, and the effect chain that adds renders. Confirm the read
      with the Profiler and Highlight updates.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      The Bad variant hides four costs in an ordinary filter: sorting in render, a new
      context value object, an inline object prop to a memo child, and an effect chain.
      The viewer reveals them, and the live counters confirm each one.
    </p>
  );
}

export const r11Lesson: Lesson = {
  id: 'r11',
  track: 'reading',
  lab: 'dashboard',
  title: 'Performance reading',
  plainGoal:
    'Read where a component spends render work - list size, work in render, props identity, context value and effects that set state - then confirm the estimate with a live counter and the Profiler.',
  variants: r11Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Read the fixture first',
      steps: [
        'Read the list size and the work the component does during render: sorting, filtering and mapping every row cost time on every render.',
        'Read the props and the context value: a new object or function each render breaks memo and changes every consumer.',
        'Read the effects: an effect that sets state adds another render, and a chain of them adds one render per link.',
      ],
    },
    {
      tool: 'Profiler and Highlight updates',
      steps: [
        'Turn on Highlight updates in React DevTools and type one character: the components that light up are the ones on the hot path.',
        'Record one keystroke in the Profiler and open the commit: the flamegraph shows how much render time each component took.',
        'Compare the read with the recording: the cost you expected should appear as the same component rendering or as extra commits.',
      ],
    },
  ],
  versions: {
    same: 'Reading render cost is the same in React 18 and 19: the component body runs on each render, memo compares props by identity, a context value is compared by Object.is, and an effect that sets state schedules another render. The Profiler records the same commits in both versions.',
    source: 'https://react.dev/reference/react/Profiler',
  },
  review: [
    {
      snippet: `function Search({ items }) {
  const [text, setText] = useState('');
  const sorted = items.slice().sort((a, b) => a.localeCompare(b));
  return (
    <>
      <input value={text} onChange={(event) => setText(event.target.value)} />
      {sorted.filter((item) => item.includes(text)).map((item) => (
        <Row key={item} item={item} />
      ))}
    </>
  );
}`,
      question: 'Someone types in the input. What is on the hot path of that keystroke?',
      choices: [
        'The sort and the filter run over the whole list during render, so every keystroke pays for both before the new text can paint',
        'The map over the rows is the only cost, because map creates a new array each render',
        'Nothing in the component costs anything; the browser repaints the input by itself',
      ],
      answer: 0,
      why: 'The component sorts a copy of the list and filters it while it renders. A keystroke changes text, so the component renders again and repeats the sort and the filter. The map is part of the same render, but the sort over the whole list is the work that grows with the list size.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read the render cost of a component before profiling it. I understand function components, props, state, render and commit, memo, context and effects.
1. Explain it in plain language first, then technically.
2. Show a good component and 2 common wrong versions with hidden render cost, and what goes wrong in each.
3. Show how I would find the cost with the Profiler and Highlight updates.
4. Note anything that differs between React 18 and 19.
5. Give me a short component to review with hidden render cost, and wait for my answer.`,
  concepts: ['pure-render', 'identity'],
  pitfalls: [],
};
