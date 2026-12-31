// Field Guide entry: a number input gives back a string (lesson b13,
// docs/architecture/lesson-spec.md section 11 and the seed line "Number input
// gives a string"). The demo reuses the lesson's Good checkout form and its
// Bad variant that adds 1 to the raw string, so "2" plus one shows "21".
import {
  goodCheckoutVariant,
  stringQuantityVariant,
} from '../../../lessons/beginner/b13-events-forms/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'number-input-gives-string',
  symptom:
    'A number input gives back a string: a total shows "21" instead of 3, or arithmetic joins digits onto the end, because the value from the field was never converted.',
  plainSymptom: 'Number input gives a string',
  category: 'forms',
  causes: [
    {
      cause:
        'Every value read from a form field is a string, even from an input with type="number". Adding 1 to the raw value uses +, which joins text when either side is a string, so "2" + 1 becomes "21" instead of 3. The DOM keeps text for all inputs; type="number" only changes which keys the browser offers and how it validates them.',
      howToConfirm: [
        {
          tool: "this entry's demo and the State tab",
          steps: [
            'Select "Bad: quantity stays a string": the total starts at "11" for a quantity of 1, because "1" + 1 joins.',
            'Replace the 1 with 2: the total becomes "21", not 3.',
            'Open the State tab: the quantity hook holds the string "2", and the total is built from that string.',
          ],
        },
        {
          tool: 'React DevTools and the Console',
          steps: [
            'Select the input in React DevTools > Components and read its value prop: it is the string "2", not the number 2.',
            'Log typeof quantity and the value in the change handler: both say string.',
            'Log quantity + 1 and Number(quantity) + 1 next to each other: the first joins text, the second adds numbers.',
          ],
        },
      ],
      fix: 'Convert before doing arithmetic: Number(quantity) + 1, or parseFloat/parseInt when the field may contain fractions or units. Check the converted value for NaN and keep the string in state for the input, converting only where the number is needed. TypeScript reports the string type, which is the reminder that the conversion is missing.',
    },
  ],
  demo: { good: goodCheckoutVariant, bad: stringQuantityVariant },
  concepts: ['data-flow'],
  lessons: ['b13'],
  learnMore: `I am learning React (beginner level). Explain why a number input gives me a string and how to do arithmetic with form values. I understand components, state, event handlers and forms.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (adding to the raw string, and trusting type="number"), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
