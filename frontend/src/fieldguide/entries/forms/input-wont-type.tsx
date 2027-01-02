// Field Guide entry: an input will not let you type (lesson b13,
// docs/architecture/lesson-spec.md section 11 and the seed line "Input won't
// let you type"). The demo reuses the lesson's Good controlled form and its Bad
// variant that passes value without an onChange handler, so the learner sees
// React put the old text back after the keystroke.
import {
  goodCheckoutVariant,
  valueWithoutOnChangeVariant,
} from '../../../lessons/beginner/b13-events-forms/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'input-wont-type',
  symptom:
    'An input will not let you type: every keystroke disappears, or the field never changes at all, while the text sits in the state or the DOM unchanged.',
  plainSymptom: "Input won't let you type",
  category: 'forms',
  causes: [
    {
      cause:
        'The input is given a value prop without an onChange handler. value tells React that the state owns the text, but no handler reports the keystroke, so the state never changes and the next render writes the old value back over what was typed. React also logs a warning that the field will render read-only.',
      howToConfirm: [
        {
          tool: "this entry's demo, the Console and the State tab",
          steps: [
            'Select "Bad: value without onChange" and type a new name: the field keeps its old text.',
            'Read the Console warning: "You provided a value prop to a form field without an onChange handler. This will render a read-only field."',
            'Open the State tab: the name hook still holds the old value after the keystroke, so nothing reached the setter.',
          ],
        },
        {
          tool: 'React DevTools and the Elements panel',
          steps: [
            'Select the input in React DevTools > Components and read its props: value is the state text and there is no onChange prop.',
            'In the Elements panel, watch the input during a keystroke: the browser briefly gets the new character, then React writes the old value back right after the event, without any render.',
            'Check the code for a readOnly or disabled attribute too; either one blocks typing without any state involved.',
          ],
        },
      ],
      fix: 'Pair value with an onChange handler that writes event.currentTarget.value into the state that supplies value, so the field and the state change together. If the field should keep its own text, use defaultValue instead of value; if it must not be edited, keep value and add readOnly (and, for a disabled field, disabled).',
    },
  ],
  demo: { good: goodCheckoutVariant, bad: valueWithoutOnChangeVariant },
  concepts: ['data-flow'],
  lessons: ['b13'],
  scene: 'controlled-input',
  learnMore: `I am learning React (beginner level). Explain why an input will not let me type. I understand components, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a value without onChange, and a readOnly or disabled field), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
