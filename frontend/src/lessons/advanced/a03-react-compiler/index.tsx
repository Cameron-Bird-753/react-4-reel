// Lesson a03: React Compiler (docs/architecture/lessons-m15-spec.md section 0
// and section a03, docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and
// 11, docs/architecture/curriculum.md "Render is a pure calculation"). The
// demos live beside this file. The Good grid is the a02 grid memoised by hand
// beside a panel that shows the cache the compiler would build; the Bad card
// breaks the Rules of React and shows a stale value even without the compiler.
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { a03Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A compiler is a program that reads your code and writes it again, a
        little differently, before the browser runs it. React Compiler reads
        each component and looks for answers it can keep: a calculated list, a
        piece of JSX, a function. When the same inputs come back, it reuses the
        saved answer instead of doing the work again. That is automatic
        memoisation: the helper that wraps components and values for you,
        because a build step wrote it instead of you.
      </p>
      <p>
        The compiler is careful, though. It can keep an answer only if the
        component always produces the same output for the same props and state.
        A component that scribbles on a prop, or looks at a ref while rendering,
        is not a reliable recipe, so the compiler skips it rather than risk
        showing an old answer. Skipping is safe, but it means no speed-up.
      </p>
      <p>
        The Good demo is the grid from a02 with the memo written by hand, next
        to a panel that shows what the compiler would cache. The Bad demo is a
        card that breaks the rules: it reads a ref while rendering, so the
        screen shows the value from the previous render, and it writes to a prop
        as well. This app does not have the compiler installed; the lesson
        explains it in text and the demos run hand-written code.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="react-compiler">React Compiler</Term> is an opt-in build step,
        not a hook or a runtime feature: a Babel plugin reads components and
        hooks and rewrites them with caches for the values and JSX they produce.
        It performs <Term id="auto-memoisation">automatic memoisation</Term>: a
        value or a piece of JSX is recomputed only when one of the inputs it
        reads has changed, so memo, useMemo and useCallback become optional for
        code the compiler can optimise. The caches are an optimisation, not a
        correctness guarantee; React may still call the component again, and the
        code must give the same result when it does.
      </p>
      <p>
        The compiler caches only code that follows the{' '}
        <Term id="rules-of-react">Rules of React</Term>: render is a pure
        calculation of props and state, props and state are read-only, and hooks
        are called unconditionally in the same order. When it meets a component
        that might break a rule, it safely skips that component and leaves the
        rest of the file optimised. Its ESLint rule, available in the{' '}
        <code>recommended</code> preset of{' '}
        <code>eslint-plugin-react-hooks</code>, names the components it cannot
        optimise; in development, React DevTools shows a &quot;Memo ✨&quot;
        badge next to components the compiler did optimise. Neither signal
        proves the app is correct, and a skipped component keeps its bug.
      </p>
      <p>
        This app has no compiler installed and no new packages, so the Good
        variant reaches a similar result by hand: <code>memo</code> for the row,{' '}
        <code>useCallback</code> for the select handler and{' '}
        <code>useMemo</code> for the filtered array, with the compiler&apos;s
        idea written beside it as static text. The Bad variant shows the other
        side: a card that writes to a prop and reads a ref during render breaks
        the rules, so the compiler would skip it, and the ref read alone is
        enough to show a stale filter value even without a compiler.
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: rules the compiler skips</h3>
      <p>
        Select the Bad &quot;rules the compiler skips&quot; variant and type
        &quot;queue&quot; in the filter. The input shows &quot;queue&quot;, but
        each card below says &quot;Card shows: queu&quot;, the text from one
        keystroke earlier. The
        &quot;Writes counted on the shared prop&quot; line jumps on every
        keystroke (twice per keystroke in StrictMode). The effect after the
        commit does write the new text into the ref, but no render follows that
        effect, so the cards never catch up until the next change.
      </p>
      <p>
        Why: the card reads <code>lastCommittedFilter.current</code> while it
        renders. A ref is a box outside React&apos;s data flow; during a render
        it still holds what the last commit wrote, not what the current render
        is about to compute. Reading it in render makes the output depend on
        something other than props and state. The card also does{' '}
        <code>widget.writesOnProp += 1</code>, which changes a prop object the
        parent owns. React Compiler treats both as Rules of React breaks: it
        cannot prove a cached result would be correct, so it leaves the
        component uncompiled. Its ESLint rule would name the component, and
        React DevTools would show no &quot;Memo ✨&quot; badge for it. Skipping
        is safe, but the bug remains: read the value the component already has
        (the filter prop) or keep the write in an event handler or effect; do
        not wait for the compiler to repair a broken render.
      </p>
    </div>
  );
}

export const a03Lesson: Lesson = {
  id: 'a03',
  track: 'advanced',
  lab: 'dashboard',
  title: 'React Compiler',
  plainGoal:
    'See the grid from a02 memoised by hand next to what React Compiler would cache automatically, then see why a component that writes a prop and reads a ref during render makes the compiler skip it and shows a stale value.',
  variants: a03Variants,
  controls: ['mount'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'ESLint: the react-hooks rules and the compiler rules',
      steps: [
        'Run the project lint (`cd frontend && npx eslint .`): it reports nothing for the Bad file. The two react-hooks rules this project enables check hook order and dependency arrays, not prop writes or ref reads (and they are off for *.bad.tsx), and the compiler\'s own lint rules (in the recommended preset of eslint-plugin-react-hooks) are not enabled in this app.',
        'In a project that adopts the compiler, that preset is the first tool to reach for: when it names a component, the compiler will skip that component rather than cache it.',
        'Read rules-break-compiler.bad.tsx beside the rule: the render writes to a prop and reads a ref, so it cannot be proven pure.',
      ],
    },
    {
      tool: 'React DevTools: the "Memo ✨" badge',
      steps: [
        'In an app with the compiler installed, open React DevTools in development mode: components the compiler optimised show a "Memo ✨" badge next to their names (react.dev, React Compiler installation, "Check React DevTools").',
        'This app has no compiler, so no badge appears. The Good variant gets its quiet rows by hand with memo, useCallback and useMemo; the badge is a check on the compiler, not a fix for a rules break.',
      ],
    },
  ],
  versions: {
    same: 'The React Compiler is an opt-in build step, not a React version feature: it supports React 17, 18 and 19, and 17 and 18 also need the React Compiler runtime package and a target setting. With the compiler enabled, memo, useMemo and useCallback become optional for components that follow the Rules of React, because the compiler inserts equivalent caches. This app does not install the compiler, so the demos and the panel describe it in text.',
    source: [
      'https://react.dev/learn/react-compiler',
      'https://react.dev/learn/react-compiler/installation',
      'https://react.dev/reference/react-compiler/configuration',
    ],
  },
  review: [
    {
      snippet: `function Profile({ user }: { user: { name: string; visits: number } }) {
  user.visits += 1;                      // writes to a prop
  const theme = useRef('light').current; // reads a ref during render
  return <p>{\`\${user.name}: \${user.visits} visits, \${theme} theme\`}</p>;
}`,
      question:
        'The compiler is enabled on this project, but this card still shows odd counts. What is the most likely explanation?',
      choices: [
        'The render writes to a prop and reads a ref, so it breaks the Rules of React and the compiler skips it',
        'The compiler cannot cache components that return a <p>',
        'The compiler needs every component wrapped in memo first',
      ],
      answer: 0,
      why: 'The compiler caches only code it can prove follows the Rules of React. Writing to a prop changes data the render does not own, and reading a ref during render makes the output depend on the last commit instead of the current props and state. The compiler safely skips such a component; it does not repair it. The fix is a pure render: report the change through an event handler or an effect, and compute the theme from props or state.',
    },
    {
      snippet: `function Ticker({ step }: { step: number }) {
  const seen = useRef(0);
  seen.current += 1;
  return <p>{\`Step \${step}, rendered \${seen.current} times\`}</p>;
}`,
      question: 'React Compiler is enabled. Which statement is true?',
      choices: [
        'Writing to a ref during render is a rules break, so the compiler cannot safely cache Ticker and may skip it',
        'The compiler makes the ref write safe because it caches the JSX',
        'The ref write is fine because refs are outside React state',
      ],
      answer: 0,
      why: 'A ref write during render is a side effect in the render phase: React may render the component more than once, so the number changes without a commit, and a cached output can disagree with a fresh render. The compiler cannot prove the output is pure and leaves Ticker uncompiled. If the count must be shown, keep it in state and update it in an event or an effect.',
    },
  ],
  learnMore: `I am learning React (advanced level). Explain React Compiler and the Rules of React it depends on. I understand components, props, state, rendering, memo, useMemo and useCallback.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a render that mutates a prop, and a render that reads or writes a ref), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['pure-render'],
  pitfalls: [],
  // The section names hypothesis and prevent; they are filled in for the Bad
  // variant.
  troubleshooting: {
    hypothesis:
      'Hypothesis: the card shows an old filter because it reads a ref during render. Test it by replacing the ref read with the filter prop the card already receives; the card text follows the input on the same render. If the value is still old, the change is not reaching the component at all, so walk up to its owner. In a project with the compiler, run its ESLint rule on the file: a component it names is skipped, which explains a missing optimisation, not a wrong value; a component whose output depends on a ref read is a rules break either way.',
    prevent:
      'Make render a pure calculation: read props and state, compute from them, and keep writes for event handlers or effects. Never mutate a prop or state object, and do not read a ref while rendering: a value needed during render belongs in state or props. Before adopting the compiler, enable its ESLint rules and make the reported components clean; after adoption, keep tests for the values on screen, because the compiler is an optimisation and the tests, not the compiler, prove the behaviour.',
  },
};
