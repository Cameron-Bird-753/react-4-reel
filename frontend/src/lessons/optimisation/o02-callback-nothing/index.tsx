// Lesson o02: useCallback that does nothing (docs/architecture/visuals-spec.md section 3,
// docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11).
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { o02Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        You give a colleague the same key each morning, so the lock need not be changed. That helps only if somebody checks: "is this the same key as yesterday?" If the lock is changed each morning anyway, keeping the key was for nothing.
      </p>
      <p>
        useCallback keeps the key: it gives you the same function again. memo on the child is the person who checks. For a child that gets a function, you need both.
      </p>
      <p>
        The first Bad version keeps the function and nobody checks. In the second one somebody checks, but the key really is a new one each time, because the function was told to change with every letter you type.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        <Term id="use-callback">useCallback</Term> returns the function of an earlier render while its dependencies are equal. It does not stop the function from being created: the code still writes a new one on each render, and React then throws it away. So useCallback by itself makes nothing faster.
      </p>
      <p>
        It pays off in two places. One: the function is a prop of a component in <Term id="memo">memo</Term>, so the props can be <Term id="referential-equality">equal by reference</Term>. Two: the function is a dependency of an effect or another hook, which would otherwise run on each render. In all other places, for example onClick on a plain button, it is not needed.
      </p>
      <p>
        When the dependency changes all the time, look for a way to need it less: use the updater form of the setter, pass the value as an argument, or move the state closer to where it is used (lesson o05).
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
      <h3>Bad: nobody compares</h3>
      <p>
        Choose this variant and type "abc". "Toolbar renders" goes up by three. The fix is memo on Toolbar, or, if the toolbar is as cheap as this one, no useCallback at all.
      </p>
      <h3>Bad: a dependency that always changes</h3>
      <p>
        Choose this variant and type "abc". The count goes up by three again. Do not "fix" this by removing note from the list: then the button would save an old note (lesson o03).
      </p>
    </div>
  );
}

export const o02Lesson: Lesson = {
  id: 'o02',
  track: 'optimisation',
  lab: 'dashboard',
  title: 'useCallback that does nothing',
  plainGoal: 'See that useCallback only keeps a function the same, and that it saves a render only when somebody compares that function.',
  variants: o02Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'the render count on screen',
      steps: [
        'In the Good variant, type three letters: "Toolbar renders" stays.',
        'Do the same in both Bad variants: it goes up by three.',
        'Use the counts on the page and not the Timeline: the Timeline does not list components in memo.',
        'These numbers are with StrictMode off. With it on, React renders twice in development and the counts double.',
      ],
    },
    {
      tool: 'React DevTools Profiler',
      steps: [
        'Turn on "Record why each component rendered" in the settings of the Profiler and record one key.',
        'In "nobody compares" it says that the parent rendered. In "a dependency that always changes" it says that the prop onRefresh changed.',
      ],
    },
    {
      tool: 'reading the code',
      steps: [
        'For each useCallback, look where the function goes.',
        'Is it a prop of a memo component, a dependency of a hook, or part of a context value? If none of these, it does nothing.',
      ],
    },
  ],
  versions: {
    same: 'useCallback and memo work the same in React 18 and 19.',
    source: ['https://react.dev/reference/react/useCallback', 'https://react.dev/reference/react/memo'],
  },
  review: [
    {
      snippet: `function SearchBar({ onSearch }) {
  const [text, setText] = useState('');
  const handleChange = useCallback((event) => {
    setText(event.target.value);
  }, []);
  return <input value={text} onChange={handleChange} />;
}`,
      question: 'What does useCallback bring here?',
      choices: [
        'Nothing: <input> is a plain element and nobody compares its handler',
        'The input renders less often',
        'The handler is not created on each render',
      ],
      answer: 0,
      why: 'The function goes to a DOM element, not to a memo component or a hook. React would be as quick with an ordinary function, and the code would be shorter.',
    },
    {
      snippet: `const List = memo(ListBase);

function Page() {
  const [query, setQuery] = useState('');
  const onPick = useCallback((id) => pick(id), []);
  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <List onPick={onPick} options={{ dense: true }} />
    </>
  );
}`,
      question: 'List is in memo and onPick is stable. Why does List still render on every key?',
      choices: [
        'useCallback with an empty list does not work',
        'memo does not work next to an input',
        'options is a new object on each render, so one prop always differs',
      ],
      answer: 2,
      why: 'memo needs all props to be equal. One new object is enough to make the comparison fail. Move the options object out of the component, or pass dense as a boolean.',
    },
  ],
  learnMore: `I am learning React (optimisation track). Explain why useCallback often changes nothing, and when it does help. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (useCallback with a child that is not in memo, and useCallback whose dependency changes on each key), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: ['usecallback-no-effect', 'memo-does-not-help'],
  troubleshooting: {
    inspect: 'Follow the function from useCallback to the place that uses it. Write down who compares it.',
    hypothesis: '"The child is not in memo." Look at its definition. "A dependency changes on each render." Look at the list and ask which value changes on each key.',
    prevent: 'Add useCallback only together with the memo child or the hook that needs it.',
  },
};
