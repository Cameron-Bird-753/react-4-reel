// Lesson o03: useCallback that remembers too much (docs/architecture/visuals-spec.md section 3,
// docs/architecture/lesson-spec.md sections 2, 5, 6, 10 and 11).
import type { Lesson } from '../../../engine/types';
import { Term } from '../../../fieldguide/Term';
import { o03Variants } from './variants';

function Plain() {
  return (
    <div>
      <p>
        A function in a component is like a note written today: it contains what was true today. useCallback is a folder that keeps the note and gives it to you again tomorrow. If something on the note has changed since then, you now act on old news.
      </p>
      <p>
        The dependency list says what the note contains. If you list everything, React throws the note away when one of those things changes, and you get a fresh one. If you leave something out, you keep the old note and nobody warns you, apart from the lint rule.
      </p>
      <p>
        So this is not about speed. The page is quick and wrong. The Good version shows two ways out: write a note that needs no facts ("add one to whatever the number is now"), or say honestly what it contains.
      </p>
    </div>
  );
}

function Technical() {
  return (
    <div>
      <p>
        The function closes over the values of the render that made it. When useCallback returns it in a later render, it is a <Term id="stale-closure">stale closure</Term>: it reads variables of a render that is over. React does nothing wrong here. It compared the list it was given.
      </p>
      <p>
        Two fixes. With an <Term id="updater-function">updater function</Term>, such as setAlerts(n =&gt; n + 1), the newest value comes in as an argument and the list may be empty. When the value is really needed, list it: the function is then new after each change, and a memo child renders again. Being right comes before being quick.
      </p>
      <p>
        The lint rule react-hooks/exhaustive-deps finds these mistakes. Do not silence it in order to keep a function stable. useMemo and useEffect have the same list and the same trap (lesson b17 for effects).
      </p>
    </div>
  );
}

function WhatBreaks() {
  return (
    <div>
      <h3>Bad: stuck at one</h3>
      <p>
        Choose this variant and press Add alert three times. The number stays at 1. In the Timeline each press gives a setState line with the same new value, 1.
      </p>
      <h3>Bad: one value is missing</h3>
      <p>
        Choose this variant, type "queue" and press Send filter: it sends " (0 alerts)", without your word. Press Add alert once and send again: now it sends "queue (1 alerts)". Bugs of this kind come and go, because any change of the listed value repairs them for a moment.
      </p>
    </div>
  );
}

export const o03Lesson: Lesson = {
  id: 'o03',
  track: 'optimisation',
  lab: 'dashboard',
  title: 'useCallback that remembers too much',
  plainGoal: 'See how a wrong dependency list makes a button work with old values, and learn the two honest ways to fix it.',
  variants: o03Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'the lab',
      steps: [
        'In "stuck at one", press Add alert three times and read "Alerts".',
        'In "one value is missing", type a word, send it, and compare the box with "Sent".',
      ],
    },
    {
      tool: 'the Timeline panel',
      steps: [
        'Press Add alert twice in "stuck at one".',
        'Both setState lines set the value 1. In the Good variant the line says "updater fn".',
      ],
    },
    {
      tool: 'the lint rule',
      steps: [
        'Run ESLint with react-hooks/exhaustive-deps.',
        'It names the value that is missing from the list.',
      ],
    },
  ],
  versions: {
    same: 'Closures and dependency lists work the same in React 18 and 19. React 19.2 added useEffectEvent for values that an effect reads without reacting to them; it is for effects, not for event handlers like these.',
    source: ['https://react.dev/reference/react/useCallback', 'https://react.dev/reference/react/useState', 'https://react.dev/reference/react/useEffectEvent'],
  },
  review: [
    {
      snippet: `const save = useCallback(async () => {
  await api.save(draft);
  setSaved(true);
}, []);`,
      question: 'Users say that an old version of their text is saved. Why?',
      choices: [
        'draft is not in the dependency list, so the function keeps the draft of the first render',
        'await makes React lose the state',
        'setSaved should come before api.save',
      ],
      answer: 0,
      why: 'The function was made in the first render and never again. With [draft] in the list it always saves the text that is on the screen.',
    },
    {
      snippet: `const toggle = useCallback(() => {
  setOpen(!open);
}, [open]);`,
      question: 'This is correct. How could toggle stay the same function all the time?',
      choices: [
        'setOpen((current) => !current) with an empty list',
        'Remove open from the list and change nothing else',
        'Replace useCallback with useMemo',
      ],
      answer: 0,
      why: 'With the updater the function reads nothing from the render, so an empty list is true. If you only remove open, the button opens once and then does nothing more.',
    },
  ],
  learnMore: `I am learning React (optimisation track). Explain stale values in useCallback and how the dependency list causes them. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an empty dependency list although state is read, and one missing dependency), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['snapshot'],
  pitfalls: ['callback-old-value', 'function-shows-old-value'],
  troubleshooting: {
    describe: 'Write down what the screen says and what the button used. "The box says queue, and an empty text was sent."',
    hypothesis: '"The callback is from an older render." Test it: change a value that is in the list and try again. If it works now, something is missing in the list.',
    prevent: 'Keep the lint rule on. Use the updater form when the next value depends on the last one.',
  },
};
