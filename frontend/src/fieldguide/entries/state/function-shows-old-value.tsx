// Field Guide entry: a function still uses an old value (lesson b03,
// docs/architecture/lesson-spec.md section 11). The demo reuses the lesson's
// Good price tags and its stale-closure Bad variant, so the learner sees a
// closure that keeps the price it captured before the raise.
import {
  goodPriceTagsVariant,
  staleClosureVariant,
} from '../../../lessons/beginner/b03-everyday-js/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'function-shows-old-value',
  symptom: 'A function still uses an old value',
  plainSymptom: 'A function still shows the old value after a change',
  category: 'state',
  causes: [
    {
      cause:
        'The function was created before the value changed, and its closure captured the old value. Later lessons add the React causes: a handler or effect created in an earlier render keeps that render\'s state snapshot (b12, b17).',
      howToConfirm: [
        {
          tool: 'Sources',
          steps: [
            'Open the page with DevTools Sources, find the function, and click the number of a line inside it to set a breakpoint. If the whole function is on one line, also turn on the inline marker inside its body and turn the first one off.',
            'Do the action that changes the value and click the button that calls the function: the browser pauses inside it.',
            'Read the Scope pane and open its "Closure" section: it lists the captured name and the old value, while the object or state around it already shows the new value.',
          ],
        },
        {
          tool: 'Console (this entry\'s demo)',
          steps: [
            'Select the Bad variant and click "Raise price, then print".',
            'Compare the two lines: label: River mug: 12 coins comes from the closure, price now: 17 comes from the object after the raise.',
            'Repeat the pattern in the Console with const mug = { price: 12 }; const { price } = mug; const label = () => price; mug.price = 17; label() still returns 12.',
          ],
        },
      ],
      fix: 'Pass the current value in when calling the function, or create the function after the value changes, so its closure captures the new value instead of the old one.',
    },
  ],
  demo: { good: goodPriceTagsVariant, bad: staleClosureVariant },
  concepts: ['snapshot'],
  lessons: ['b03'],
  learnMore: `I am learning React (beginner level). Explain why a function still uses an old value after the data changed. I understand functions, variables, objects and closures.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
