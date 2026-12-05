// Lesson b11: fighting React by touching the DOM yourself
// (docs/architecture/lessons-m6-spec.md section b11 and section 0). This module
// names the lesson, its lab and its variants so the registry can list it after
// b10; step 2 of the order fills in the Plain, Technical, whatBreaks, spotIt,
// versions, review, learnMore and troubleshooting text.
import type { Lesson } from '../../../engine/types';
import { b11Variants } from './variants';

function Placeholder() {
  return <p>The lesson text follows in step 2.</p>;
}

export const b11Lesson: Lesson = {
  id: 'b11',
  track: 'beginner',
  lab: 'clock',
  title: 'Fighting React: touching the DOM yourself',
  plainGoal:
    'Watch a panel keep state and DOM in step, then see what goes wrong when code edits the page behind React\'s back.',
  variants: b11Variants,
  controls: ['mount', 'strict'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [{ tool: 'DOM panel', steps: ['Watch which node changed and when.'] }],
  versions: {
    same: 'Imperative DOM access through a ref works the same in React 18 and 19; React still owns the nodes it renders.',
    newIn19: false,
    source: 'https://react.dev/learn/manipulating-the-dom-with-refs',
  },
  review: [
    {
      snippet: 'document.getElementById("label").textContent = "Done!";',
      question: 'Why can the text be overwritten by the next render?',
      choices: ['React compares with its last render, not the DOM', 'Text nodes cannot be changed'],
      answer: 0,
      why: 'React tracks the output of its previous render; a direct DOM edit is invisible to it.',
    },
  ],
  learnMore:
    'I am learning React (beginner level). Explain why direct DOM edits inside a component fight React, and when a ref is the right tool. I understand components, state, props and rendering.',
  concepts: ['ownership'],
  pitfalls: ['dom-change-undone', 'removechild-crash'],
};
