// Lesson a02: memo, useMemo and useCallback (docs/architecture/
// lessons-m15-spec.md section 0 and section a02, docs/architecture/
// lesson-spec.md sections 2, 5, 6, 10 and 11, docs/architecture/
// curriculum.md "Identity"). The demos live beside this file. The Good grid
// keeps its rows quiet with memo and stable props; the Bad demos pass new
// object/function props each render and memoise a calculation with the filter
// missing from its dependencies.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a02Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        Imagine a wall of scoreboards, one per widget, and a painter who walks
        along the row after every change. On a normal day the painter repaints
        every board, even the ones whose number has not moved. That is what
        happens when a component renders again: React calls it and compares the
        result with what is already on screen.
      </p>
      <p>
        A memoised row is a board with a note on it: &quot;nothing changed
        since last time, skip me&quot;. Before painting, the painter compares the
        new instruction card with the old one. If it is the same card, the board
        is left alone. The trick is how &quot;the same&quot; is checked: React
        looks at the card itself, not at what is written on it. Hand the painter
        a fresh card with the same words and it counts as a new card. That is
        why a handler or a style object written straight into the JSX defeats
        the note: the card is new on every keystroke.
      </p>
      <p>
        Two helpers keep the cards the same. One keeps a function card from
        being rewritten while its inputs have not changed; the other keeps the
        answer to a calculation, so the list is not filtered again when something
        else changes, such as which row is selected. Used carelessly, the
        memoised answer can be the answer from the first render forever: if the list of inputs is missing the
        filter, the painter never gets a new answer.
      </p>
      <p>
        The Good demo shows the careful version: type in the filter and the
        grid updates, but the rows that stay on screen keep their render count.
        The first Bad demo writes a new card for every row on every render, so
        every row repaints. The second Bad demo freezes the filtered list at the
        first render, so the input changes while the list and its count do not.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="memo">memo</Term> wraps a component and shallow-compares the
        next props with the previous ones using Object.is. When every prop is
        the same reference as before, React reuses the previous render output
        and does not call the component. It is not a guarantee: a parent render
        with equal props is skipped, but changed state, changed context or a new
        instance still renders the component.
      </p>
      <p>
        <Term id="use-callback">useCallback</Term> returns the same function
        reference while its dependencies are unchanged, and{' '}
        <Term id="use-memo">useMemo</Term> returns the same calculated value
        while its dependencies are unchanged. Both compare dependencies with
        Object.is, so the dependency array is part of the contract: a value the
        callback or factory reads and the array leaves out is read from an old
        render.
      </p>
      <p>
        The comparison behind all three is{' '}
        <Term id="referential-equality">referential equality</Term>. A new object
        literal, array literal or arrow function has a new identity on every
        render, so it counts as a changed prop or dependency even when its
        contents are equal. That is why the Good grid keeps its select handler
        with useCallback, keeps the filtered array in useMemo, and passes row
        objects that come from a module-level array; the Bad
        &quot;memo new props&quot; grid creates a new style object and a new
        arrow function inside the map.
      </p>
      <p>
        useMemo is a performance tool, not a correctness tool: React may discard
        a cached value, so code must still work if the factory runs again.
        Memoising a trivial value costs a comparison and an array and buys
        nothing, while memoising a real calculation with an incomplete
        dependency list buys a stale result. When a list is genuinely huge, memo
        per row is not the whole answer either: <Term id="virtualisation">virtualisation</Term>{' '}
        renders only the rows near the viewport and keeps the rest as
        placeholders, and the React Compiler explored in a03 can insert
        memoisation automatically from code that follows the rules of React.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: new props each render</h3>
      <p>
        Select the Bad &quot;new props each render&quot; variant and type
        &quot;queue&quot; in the filter. The Queue row&apos;s &quot;renders&quot;
        count goes up on every keystroke, even though its value and name did not
        change. In the Profiler, record one keystroke: every visible row appears
        in the commit, and React DevTools &quot;Why did this render?&quot; gives
        &quot;props changed&quot;. With Highlight updates on, every row flashes
        on each character.
      </p>
      <p>
        Why: the row is wrapped in memo, but the grid passes a new{' '}
        <code>style</code> object and a new inline <code>onSelect</code>{' '}
        function on every render. memo compares props with Object.is, sees two
        different references, and calls the row again. The fix is the Good
        pattern: pass primitives or module-level objects, keep the handler with
        useCallback, and memoise the array the map walks.
      </p>

      <h3>Bad: memo everything, wrong deps</h3>
      <p>
        Select the Bad &quot;memo everything, wrong deps&quot; variant and type
        &quot;queue&quot;. The input shows &quot;queue&quot;, but the line below
        still says &quot;Showing 8 of 8 widgets.&quot; and &quot;Current filter:
        no filter.&quot;, and all eight rows are still on screen. The list and
        its count are stuck at the first render, while the state behind the
        input has already changed.
      </p>
      <p>
        Why: <code>useMemo</code> calculates the filtered rows and the filter
        label, but its dependency array is empty. The calculation reads{' '}
        <code>filter</code>; because <code>filter</code> is not listed, React
        keeps the result from the first render and never recomputes it. The
        comparison here is also why memoising a trivial value is a poor trade:
        the extra memo wiring adds work and a way to get the dependency list
        wrong.
      </p>
    </div>
  );
}

export const a02Lesson: Lesson = {
  id: 'a02',
  track: 'advanced',
  lab: 'dashboard',
  title: 'memo, useMemo and useCallback',
  plainGoal:
    'Keep the grid rows still while the filter is typed, then see the two ways memoisation goes wrong: new object and function props defeat memo, and a useMemo with the wrong dependencies shows stale data.',
  variants: a02Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Profiler: which rows are in each commit',
      steps: [
        'Open the React DevTools Profiler, start recording and type one character in the Good filter: the commit lists the grid, but the rows that stayed on screen are grey, because memo skipped them.',
        'Switch to the Bad "new props each render" variant and type one character: every visible row is coloured in the commit, even where the value and name are unchanged.',
        'Switch to the Bad "memo everything, wrong deps" variant and type a filter: the commit shows only the grid component. It did render, but the list it drew still comes from the first render.',
      ],
    },
    {
      tool: 'Highlight updates',
      steps: [
        'Turn on Highlight updates in React DevTools and type in the Good filter: a box is drawn around the whole grid, but no separate box appears around a row that stays on screen.',
        'Do the same in the Bad "new props each render" variant: every row flashes on every keystroke. That is the visual signature of a prop with a new identity.',
        'In the Bad "memo everything, wrong deps" variant, watch the list: it does not update at all while the input changes, because the memoised value never changes.',
      ],
    },
    {
      tool: 'the render counts on screen',
      steps: [
        'In the Good variant, note the Queue row count, type "queue" and compare: the count is unchanged at the end.',
        'In the Bad "new props each render" variant, do the same: the Queue count rises by one per keystroke.',
        'In the Bad "memo everything, wrong deps" variant, compare the input with the count and label beside it: the input advances, the memoised text stays at the first render.',
      ],
    },
  ],
  versions: {
    same: 'memo, useMemo and useCallback behave the same in React 18 and 19: memo shallow-compares props with Object.is, useCallback keeps a function identity while its dependencies are unchanged, and useMemo keeps a value while its dependencies are unchanged. The dependency array is still the contract that decides when a memoised value is recomputed. The React Compiler is a separate, opt-in build tool (version 1.0 came out in October 2025 and it works with React 17, 18 and 19) that can insert this memoisation automatically; a03 covers it. The hooks themselves are unchanged.',
    source: [
      'https://react.dev/reference/react/memo',
      'https://react.dev/reference/react/useMemo',
    ],
  },
  review: [
    {
      snippet: `const Row = memo(function Row({ row, style, onSelect }: RowProps) {
  return (
    <li style={style}>
      <button type="button" onClick={() => onSelect(row.id)}>
        {row.name}
      </button>
    </li>
  );
});

// In the parent's render:
visibleRows.map((row) => (
  <Row
    key={row.id}
    row={row}
    style={{ borderLeft: row.id === selectedId ? '4px solid green' : 'none' }}
    onSelect={(id) => setSelectedId(id)}
  />
));`,
      question:
        'The parent re-renders because the filter changed, but each row object is the same as before. What happens to the rows that stay on screen?',
      choices: [
        'Every one re-renders, because the style object and the onSelect function are created again on every parent render',
        'None re-renders, because the row object is unchanged',
        'Only the selected row re-renders, because only its style has a different value',
      ],
      answer: 0,
      why: 'memo compares every prop with Object.is. The row object is the same, but the style object and the arrow function are new references on each parent render, so memo cannot skip any row. Pass a stable primitive such as selected and build the style inside the row, and keep the handler with useCallback.',
    },
    {
      snippet: `const [filter, setFilter] = useState('');
const visible = useMemo(
  () => rows.filter((row) => row.name.includes(filter)),
  [],
);`,
      question:
        'The learner types "queue" in the filter. The input shows "queue", but the list still shows every row. Why?',
      choices: [
        'The useMemo dependency array is empty, so React keeps the result from the first render and never recalculates it',
        'useMemo is broken when it returns an array',
        'The filter input is uncontrolled, so the state never changes',
      ],
      answer: 0,
      why: 'The factory reads filter, but the dependency array lists nothing. React compares the dependencies it has, sees no change, and reuses the first result forever. Adding [filter] makes the memoised list recompute when the filter changes; an empty array is only correct when the factory reads nothing that can change.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain memo, useMemo and useCallback, when they help and when they do not. I understand components, props, state, rendering, referential equality and lists with keys.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (memo with new object/function props, and useMemo with a dependency missing), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: ['memo-does-not-help', 'huge-list-slow'],
  // The section names order, hypothesis and prevent; they are filled in for
  // the two Bad variants.
  troubleshooting: {
    order:
      'Reproduce the bug one action at a time. Note which rows carry a render count that jumps just by typing one character, then select the row in React DevTools and read why it rendered. Compare the same keystroke in the Good variant, where only the grid and header re-render. In the Bad "memo new props" variant the jumping count points at the props; in the Bad "memo everything" variant the input moves while the count and list do not, which points at the memoised calculation.',
    hypothesis:
      'Hypothesis 1: memo is in place but a prop is a new object, array or function each render. Test it by moving the style to a stable value or module-level constant and wrapping the handler in useCallback; the row count stops rising. Hypothesis 2: useMemo keeps an old value because its dependency array is missing the filter. Test it by adding filter to the array; the list starts updating, and without the entry it stays stale.',
    prevent:
      'Pass the smallest stable values you can: primitives, module-level objects and functions kept with useCallback. Put every value the useMemo factory reads into its dependency array, and do not memoise trivial values or every component by default: profile first, then memoise the rows that measurably cost. For a list of thousands of rows, combine stable rows with virtualisation so only the visible window renders.',
  },
};
