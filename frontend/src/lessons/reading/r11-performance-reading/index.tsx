// Lesson r11: Performance reading
// (docs/architecture/curriculum.md, Reading & Reviewing track;
// docs/architecture/lessons-m11-spec.md section r11). The demos live beside
// this file; the lesson text follows docs/architecture/lesson-spec.md sections
// 2, 5, 6, 10 and 11. The skill is reading where a component spends render
// work - list size, work in render, props identity, context value and effects
// that set state - so a hot path is found in the code before a profiler is
// opened.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { r11Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A kitchen reads the order sheet before service starts. Even without cooking
        anything, the sheet tells the cook what will be expensive: one dish for every
        guest, a sauce that has to be stirred again for each order, ingredients that do
        not change so the prep can be reused, every station hearing every order, and a
        plate that passes through three stations before it leaves. The cook who reads
        that first knows where the rush will hurt, long before the first order arrives.
      </p>
      <p>
        A React component has the same kind of order sheet, and it is the code itself.
        The list it walks is its number of guests. The sorting, filtering or totalling
        it does while it renders is the sauce stirred again on every order. Its props are
        the ingredients: if the same ingredients arrive as a brand-new box each time, the
        prep cannot be reused. A shared context value is the announcement over the whole
        kitchen: build a new one and every station stops to listen. An effect that sets
        state is a station sending the plate to another station, which sends it to a
        third: more passes for one order.
      </p>
      <p>
        The Good demo is the order sheet made checkable. It lists where cost can come
        from, says how many renders one keystroke should cause, and then runs the same
        component live with a render counter. You set an estimate, type a character and
        check the estimate against the counter. The Bad demo is a filter that looks
        ordinary but hides four costs: a sort during render, a new context value object,
        an inline object prop to a memoised row, and a chain of two effects. Reveal the
        four costs and the counters on screen confirm each one.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="render-cost">Render cost</Term> is the work React does each time it
        calls a component function: reading props and state, running the calculations in
        the body, building the element tree and comparing the result with the previous
        one. The cost of one render is usually small; the cost that matters is the
        product of that work and the number of times it runs. A list of 12 notes filtered
        in render costs almost nothing; the same code over thousands of rows that must
        all be drawn again can be felt on each keystroke, because the filter and the rows
        are walked on every render.
      </p>
      <p>
        The <Term id="hot-path">hot path</Term> is the part of the code that runs again
        for every repetition of a common action, such as each keystroke in an input.
        Read five things on that path before opening a profiler. First, the list size:
        a <code>map</code>, <code>filter</code>, <code>sort</code> or total in the
        component body walks the whole list on every render. Second, the work in render:
        sorting a copy, building a derived array or formatting data during render repeats
        that work for unrelated renders too. Third, props identity: a new object literal
        or inline function passed to a <Term id="memoisation">memoised</Term> child is a
        new identity on every render, so{' '}
        <Term id="referential-equality">referential equality</Term> fails and memo cannot
        skip it.
      </p>
      <p>
        Fourth, the context value: a provider that builds a new value object during
        render changes the identity every consumer reads, so each consumer re-renders
        even when the data it uses did not change; "Why did this render?" names a context
        change, and <Term id="render-cause">render cause</Term> separates it from new
        props or state. Fifth, effects that set state: an effect that copies one state
        value into another adds a render, and a chain of such effects adds one render per
        link, which is an <Term id="effect-chain">effect chain</Term>. None of these is a
        crash; they are costs on the hot path.
      </p>
      <p>
        <Term id="profiling">Profiling</Term> confirms the read rather than replacing it.
        Turn on <Term id="highlight-updates">Highlight updates</Term> and repeat the action
        to see which components light up. Record the same action in the Profiler, open the
        commit and read the flamegraph and "Why did this render?" for the components the
        read named. If the recording shows a component the read did not predict, the code
        is hiding a cost; if it shows cost where the read expected it, the smallest fix is
        known before the profiler was needed.
      </p>
      <h3>Checklist: questions to ask before you profile</h3>
      <ul>
        <li>
          <strong>How big is the list?</strong> Which <code>map</code>,{' '}
          <code>filter</code>, <code>sort</code> or total walks every row, and how large
          can the list get?
        </li>
        <li>
          <strong>What runs during render?</strong> Which of that work could run only
          when its inputs change, or move to an event handler?
        </li>
        <li>
          <strong>Do props keep their identity?</strong> Which memoised child receives a
          new object or function on every render?
        </li>
        <li>
          <strong>Does the context value change?</strong> Is the provider value a new
          object literal each render, and which consumers read it?
        </li>
        <li>
          <strong>Do effects set state?</strong> Which state value is a copy of another,
          and how many effects does one action set off?
        </li>
        <li>
          <strong>Which of these is actually on the hot path?</strong> Rank the costs by
          how often the action repeats and how large the list can grow; that is where the
          profiler should look first.
        </li>
      </ul>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: four hidden costs in an ordinary filter</h3>
      <p>
        Select &quot;Bad: hidden costs&quot; and type one character. The input updates,
        the sorted list filters, and the counters climb: <code>Board renders</code>,{' '}
        <code>Sorted board renders</code>, <code>Context badge renders</code> and{' '}
        <code>Memo row renders</code> all move. The board looks like a normal filter,
        which is the point: the costs are in how it is written, not in what it shows.
        Click &quot;Reveal the four hidden costs&quot; and each one is named beside the
        counter that confirms it.
      </p>

      <h4>Cost 1: sorting in render on each keystroke</h4>
      <p>
        <code>SortedBoard</code> copies all 12 notes, sorts the copy and filters it while
        the component renders. The <code>Sorted board renders</code> counter rises on
        every board render, so the sort runs again for each keystroke and once more for
        every extra render the effect chain adds. The counter is driven by the board&apos;s
        parent renders: it shows how often the sort repeats, not an isolated cause. The
        symptom is not a visible bug; it is the work that grows with the list size.
      </p>
      <p>
        Why: the sort is part of the render calculation. React calls the component again
        whenever its props or state change, and the body has no memory of the previous
        result, so the whole list is sorted again. The smallest fix is to sort when the
        list changes (or keep the sorted order in one place) and let a keystroke only
        filter it.
      </p>

      <h4>Cost 2: a new context value object</h4>
      <p>
        The provider builds <code>{'{ query }'}</code> during its render, so{' '}
        <code>Context badge renders</code> climbs on every board render, including a
        render where the query did not change. React compares a context value by
        identity, and a new object literal is a new identity each time. The badge is
        wrapped in <code>memo</code> with one stable prop, so a stable context value
        would let memo skip it; the new value object is the only reason the counter
        moves.
      </p>
      <p>
        Why: every consumer of the context re-renders when the value changes by{' '}
        <code>Object.is</code>. The badge only needs the text, but it receives a new
        object wrapper around it on every render. Passing the string itself as the value,
        or keeping the object with <code>useMemo</code> until <code>query</code> changes,
        stops the renders where the text did not change.
      </p>

      <h4>Cost 3: an inline object prop to a memo child</h4>
      <p>
        <code>MemoRow</code> is wrapped in <code>memo</code>, yet{' '}
        <code>Memo row renders</code> rises on every board render. The parent passes{' '}
        <code>style={'{{ color: \'#334155\' }}'}</code> inline, so the row receives a new
        object on every render and the shallow prop comparison always sees a change.
      </p>
      <p>
        Why: <code>memo</code> keeps the previous render only when every prop is equal by
        reference. A fresh object literal fails that test even though its fields are the
        same. Moving the style to a module-level constant, or keeping it stable with{' '}
        <code>useMemo</code>, lets memo skip the row.
      </p>

      <h4>Cost 4: an effect chain that sets state</h4>
      <p>
        One effect copies <code>query</code> into <code>lowerQuery</code>, and a second
        effect copies <code>lowerQuery</code> into <code>summary</code>. The{' '}
        <code>Board renders</code> counter climbs by three per keystroke in production
        (six with StrictMode on): the keystroke render, then one render for each effect
        that sets state.
      </p>
      <p>
        Why: a <code>setState</code> from an effect schedules another render, and the
        second effect listens to the value the first one set, so one action sets off a
        chain. The values could be calculated during render from <code>query</code>; with
        no state to copy there is no second render. That is the fix the Good variant
        demonstrates.
      </p>

      <h3>Good: read the cost, then check it</h3>
      <p>
        The Good variant asks the same five questions of a clean note list. The list is
        small, the filter runs in render because it must, the note data is module-level,
        the text travels as a prop rather than through a rebuilt context value, and no
        effect copies state. Its estimate is one render per keystroke, and the live
        counter agrees. The lesson is not that any render work is a bug; it is that a
        reader can predict the cost from the code, then use the profiler to confirm
        rather than to discover.
      </p>
    </div>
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
      tool: 'The fixture, read before you run it',
      steps: [
        'Read the list size and the work the component does during render: every map, filter, sort and total walks the list again on each render.',
        'Read the props and the context value: a new object literal or inline function each render breaks memo and changes every consumer of the context.',
        'Read the effects: an effect that sets state adds a render, and a chain of them adds one render per link. Rank the costs by how often the action repeats.',
      ],
    },
    {
      tool: 'Profiler and Highlight updates',
      steps: [
        'Turn on Highlight updates in React DevTools and repeat the action once: the components that light up are the ones on the hot path.',
        'Record the same action in the Profiler and open each commit (in the Bad demo one typed letter makes three): the flamegraph shows how much render time each component took, and "Why did this render?" names props, state or context.',
        'Compare the recording with the read. A component you did not predict means the code hides a cost; a component you did predict confirms where the smallest fix goes.',
      ],
    },
  ],
  versions: {
    same: 'Reading render cost is the same in React 18 and 19: the component body runs on each render, memo compares props by identity, a context value is compared by Object.is, and an effect that sets state schedules another render. The Profiler records the same commit information in both versions, so the read-before-profiling method does not change.',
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
    {
      snippet: `function Sheet() {
  const [text, setText] = useState('');
  const [lower, setLower] = useState('');
  const [summary, setSummary] = useState('');

  useEffect(() => {
    setLower(text.toLowerCase());
  }, [text]);

  useEffect(() => {
    setSummary(\`\${lower.length} characters\`);
  }, [lower]);

  return (
    <>
      <input value={text} onChange={(event) => setText(event.target.value)} />
      <p>{summary}</p>
    </>
  );
}`,
      question:
        'One keystroke sets text. How many renders of Sheet does it cause in production before the screen settles?',
      choices: [
        'Three: the render with the new text, then one render for each effect that sets state',
        'One: React batches the effect updates into the keystroke render',
        'Two: only the first effect causes a render; the second reads the same value',
      ],
      answer: 0,
      why: 'Each setState from an effect schedules a render. The keystroke renders Sheet with the new text; the first effect sets lower and renders again; the second effect sees the new lower, sets summary and renders a third time. The values could be calculated during render instead, which removes both extra renders.',
    },
  ],
  learnMore: `I am learning React (reading level). Explain how to read the render cost of a component before profiling it: list size, work in render, props identity, context value and effects that set state. I understand function components, props, state, render and commit, memo, context and effects.
1. Explain it in plain language first, then technically.
2. Show a good component and 2 common wrong versions with hidden render cost, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the cost with the Profiler and Highlight updates.
4. Note anything that differs between React 18 and 19.
5. Give me a short component to review with hidden render cost, and wait for my answer.`,
  concepts: ['pure-render', 'identity', 'effects-sync'],
  pitfalls: [
    'typing-feels-slow',
    'everything-rerenders-when-typing',
    'memo-does-not-help',
    'effect-for-a-calculation',
  ],
  // The demo's Timeline tab is labelled "Timeline" (panels/DemoLab.tsx, TABS),
  // and every lesson's DemoLab renders it, so the order step names a real panel
  // without needing any change under panels/.
  troubleshooting: {
    order:
      'Order: open the Timeline tab, clear it, and type one character in the Bad demo. The lines show one render for the keystroke, then one render for each effect that sets state; the counters on screen name which component took part in each. In the Good demo the same action is one render and one commit.',
    hypothesis:
      'Hypothesis: the cost is in render, not in the network or the browser. Find the five sources in the code and pick the one with the largest list or the most repeated work. Change only that one thing (sort outside render, keep the context value stable, move the style out, calculate the derived values during render), then type the same character again and read the counters and the Profiler commit.',
  },
};
