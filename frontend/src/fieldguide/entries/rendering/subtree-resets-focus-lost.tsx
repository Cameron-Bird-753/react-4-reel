// Field Guide entry: the subtree is re-created and the input loses focus on
// every keystroke (lesson b16, docs/architecture/lesson-spec.md section 11 and
// the seed line "Whole subtree resets / input loses focus on every keystroke").
// The demo reuses the lesson's Good customer note form and its Bad
// component-inside-component form, so the learner sees the draft survive in one
// and the focus and text vanish in the other.
import {
  componentInsideComponentVariant,
  goodCustomerNoteVariant,
} from '../../../lessons/beginner/b16-show-hide-reset/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'subtree-resets-focus-lost',
  symptom:
    'The input you are typing in loses focus after every character and the text typed so far disappears, even though nothing on the page should have replaced it. The Timeline shows the component unmounting and mounting again around each keystroke.',
  plainSymptom: 'Input loses focus on every keystroke',
  category: 'rendering',
  causes: [
    {
      cause:
        'A component is declared inside another component (or inside any function that runs on every render), so each parent render creates a new function object. React compares component types by identity, so a new function is a different type. At the same position React unmounts the old component, with its state and its DOM node, and mounts a new one. The input you were typing in is replaced by a new, empty input, so the focus and the text are gone.',
      howToConfirm: [
        {
          tool: 'React DevTools Components panel',
          steps: [
            'Select the input\u2019s component in the tree and type one character: the entry is replaced by a new instance whose hooks show an empty draft.',
            'Use the "rendered by" chain: the component that keeps disappearing is rendered by the same parent whose state changes on each keystroke.',
            'Repeat the same keystroke in the Good demo: the same instance stays selected and its hook keeps the text, which shows the difference.',
          ],
        },
        {
          tool: 'Timeline panel',
          steps: [
            'Type one character and read the lines in order: a render of the parent, a render of the input under a new instance number such as "NoteInput (2)", a commit, then "unmount NoteInput" for the old instance.',
            'The unmount line is the replacement: the old instance, with the focus and the text, is gone before the new one mounts.',
            'In the Good variant, type and watch the Timeline: no unmount line appears, so the text and the focus stay.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the component definition: if it sits inside the parent\u2019s function body instead of at the top level of the module, every parent render creates a new type.',
            'Compare with the Good variant, where the same component is declared once at module level and receives its data as props.',
          ],
        },
      ],
      fix: 'Move the inner component to the top level of the module, outside the parent, and pass the data and callbacks it needs as props. A component declared in render is a new type every time, and no key can keep its state. If you only want to hide it, keep it mounted and hide it with CSS or the hidden attribute instead of removing it from the tree.',
    },
  ],
  demo: { good: goodCustomerNoteVariant, bad: componentInsideComponentVariant },
  concepts: ['identity'],
  lessons: ['b16'],
  learnMore: `I am learning React (beginner level). Explain why an input loses focus and its text on every keystroke. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a component declared inside another component, and a component re-created by a changing key or type), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
