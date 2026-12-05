// Lesson b16: showing, hiding and resetting (docs/architecture/
// lessons-m7-spec.md section b16 and section 0). Step 1 registers the lesson
// with its four variants; the full lesson text follows in step 2.
import type { Lesson } from '../../../engine/types';
import { b16Variants } from './variants';

function Plain() {
  return (
    <p>
      Cover a whiteboard with a cloth and the writing is still there; carry it
      out of the room and wipe it and the writing is gone.
    </p>
  );
}

function Technical() {
  return (
    <p>
      React keeps a component and its state when the type and the position stay
      the same; removing it from the tree or changing its key mounts a new one.
    </p>
  );
}

function WhatBreaks() {
  return (
    <p>
      A component defined inside another is re-created on every render, a
      conditional draft is unmounted when hidden, and an unkeyed form keeps the
      previous customer&apos;s draft.
    </p>
  );
}

export const b16Lesson: Lesson = {
  id: 'b16',
  track: 'beginner',
  lab: 'shop',
  title: 'Showing, hiding and resetting',
  plainGoal:
    'Hide a customer note and it keeps its draft; switch customer and it starts again. The bad variants show a form re-created on each keystroke, a draft lost by unmounting and a draft that follows the wrong customer.',
  variants: b16Variants,
  controls: ['mount', 'strict'],
  Plain,
  Technical,
  whatBreaks: WhatBreaks,
  spotIt: [
    {
      tool: 'Timeline',
      steps: ['Watch for unmount lines while hiding the draft.'],
    },
  ],
  versions: {
    same: 'React decides what to keep by component type, position and key, and this works the same in React 18 and 19.',
    source: 'https://react.dev/learn/preserving-and-resetting-state',
  },
  review: [
    {
      snippet: `function Note() {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      {open && <Draft />}
    </section>
  );
}`,
      question: 'What happens to a typed draft after hiding and showing it?',
      choices: ['It stays', 'It is gone', 'It is saved elsewhere'],
      answer: 1,
      why: 'Rendering nothing unmounts Draft and discards its state.',
    },
  ],
  learnMore: `I am learning React (beginner level). Explain showing, hiding and resetting component state. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
  concepts: ['identity'],
  pitfalls: ['subtree-resets-focus-lost', 'reset-or-persist-wrong'],
};
