// Lesson a09 registry entry: the lesson text is filled in by the next step of
// this order (docs/architecture/lessons-m16-spec.md section 0 and section a09).
import type { Lesson } from '../../../engine/types';
import { a09Variants } from './variants';

function Placeholder() {
  return <div />;
}

export const a09Lesson: Lesson = {
  id: 'a09',
  track: 'advanced',
  lab: 'dashboard',
  title: 'Portals, bubbling and accessible dialogs',
  plainGoal:
    'Render a widget settings dialog with createPortal and see why a click inside it still reaches the React parent.',
  variants: a09Variants,
  controls: ['mount', 'strict'],
  Plain: Placeholder,
  Technical: Placeholder,
  whatBreaks: Placeholder,
  spotIt: [
    {
      tool: 'Elements panel',
      steps: ['Inspect the portalled dialog and read its DOM parent.'],
    },
  ],
  versions: {
    same: 'createPortal behaves the same in React 18 and 19.',
    source: 'https://react.dev/reference/react-dom/createPortal',
  },
  review: [
    {
      snippet: 'const dialog = createPortal(<div />, document.body);',
      question: 'Where is the dialog in the DOM?',
      choices: ['Inside document.body', 'Inside the parent component'],
      answer: 0,
      why: 'The portal renders into the node it is given.',
    },
  ],
  learnMore: 'I am learning React (advanced level). Explain portals.',
  concepts: [],
  pitfalls: [],
};
