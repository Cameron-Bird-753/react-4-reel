// Lesson o05: Fix the structure before you add memo (docs/architecture/visuals-spec.md section 3,
// docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11).
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { o05Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        If one person in an office needs the news, you can shout it through the whole building, or you can tell that person. State at the top of the page is shouting: everybody stops and listens, although only one input wanted to know.
      </p>
      <p>
        You could give everybody earplugs. That is memo, and it works. But it is simpler not to shout: put the state into the small component that uses it, and the rest of the page never hears about it.
      </p>
      <p>
        The Good version also shows a useful trick. The frame has the state, and the slow chart is inside the frame on the screen. But the page made the chart and only handed it in. When the frame renders, it holds the same chart as before, so there is nothing to do.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        A state change renders the component that owns the state and everything below it. So the place of the state decides how much work a change makes. <Term id="lifting-state-up">Lifting state up</Term> is right when two components share it; when only one uses it, keep it there.
      </p>
      <p>
        When a component renders and returns the very same element object as last time in some place, React skips that part. That is why children passed in from above stay quiet: the element was made by the parent, and the parent did not render. Context and own state can still render them.
      </p>
      <p>
        The same fact explains the last Bad version. There the page with the state makes the children, so they are new each time, and <Term id="memo">memo</Term> on the panel fails. Put memo on Chart itself, or move the state down. react.dev lists these steps first: accept JSX as children, keep state local, and only then memoise.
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
      <h3>Bad: state at the top</h3>
      <p>
        Choose this variant and type "abc". "Chart renders" goes up by three, each time with the full cost of the chart. The chart uses nothing of the note.
      </p>
      <h3>Bad: memo with children</h3>
      <p>
        Choose this variant and type "abc". The count goes up by three again. The memo is in the right area, but on a component whose children are made by the page that renders.
      </p>
    </div>
  );
}

export const o05Lesson: Lesson = {
  id: 'o05',
  track: 'optimisation',
  lab: 'dashboard',
  title: 'Fix the structure before you add memo',
  plainGoal: 'Stop a slow part from rendering by moving state to where it is used, with no memo at all.',
  variants: o05Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'the render count on screen',
      steps: [
        'Type three letters in each variant and compare "Chart renders".',
        'Use the counts on the page and not the Timeline: the Timeline does not list components in memo.',
        'These numbers are with StrictMode off. With it on, React renders twice in development and the counts double.',
      ],
    },
    {
      tool: 'Highlight updates',
      steps: [
        'Turn on "Highlight updates when components render" in the settings of React DevTools.',
        'Type in "state at the top": the frames flash around the whole page. In the Good variant they flash around the note frame only.',
      ],
    },
    {
      tool: 'reading the code',
      steps: [
        'For each useState, find all places that use the value.',
        'If all of them are in one small part, the state can move there.',
      ],
    },
  ],
  versions: {
    same: 'Where state lives and how children behave is the same in React 18 and 19.',
    source: ['https://react.dev/reference/react/useMemo', 'https://react.dev/reference/react/memo'],
  },
  review: [
    {
      snippet: `function App() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Layout>
      <button onClick={() => setIsOpen(!isOpen)}>Help</button>
      {isOpen && <HelpPanel />}
      <HugeTable />
    </Layout>
  );
}`,
      question: 'Opening the help is slow, because HugeTable renders. What is the simplest good fix?',
      choices: [
        'Wrap Layout in memo',
        'Put isOpen into a context',
        'Move isOpen, the button and the panel into their own Help component',
      ],
      answer: 2,
      why: 'Then only Help renders when it opens. memo on Layout would not help, because its children are new each time. A context would still have its state somewhere above.',
    },
    {
      snippet: `function ScrollTracker({ children }) {
  const [y, setY] = useState(0);
  return (
    <div onScroll={(e) => setY(e.currentTarget.scrollTop)}>
      <Progress value={y} />
      {children}
    </div>
  );
}

// in App:
<ScrollTracker><Article /></ScrollTracker>`,
      question: 'Does Article render while the user scrolls?',
      choices: [
        'No: App made the element and App does not render, so children is the same object',
        'Yes, all children of a component with state render',
        'Only if Article is not in memo',
      ],
      answer: 0,
      why: 'setY renders ScrollTracker. Its children prop is the same element as before, so React skips Article. No memo is needed.',
    },
  ],
  learnMore: `I am learning React (optimisation track). Explain how the place of state decides what renders, and how passing children avoids renders. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (state kept too high in the tree, and memo around a component that gets JSX children), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['ownership', 'data-flow'],
  pitfalls: ['typing-renders-page', 'everything-rerenders-when-typing'],
  troubleshooting: {
    owner: 'Ask which component owns the state that changes on each key, and which components really read it.',
    hypothesis: '"The state is too high." Test it: move the input and its state into a small component and count again.',
    prevent: 'Start with state next to the place that uses it. Lift it only when a second component needs it.',
  },
};
