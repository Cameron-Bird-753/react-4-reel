// Field Guide entry: two places on the page show different numbers for the same
// thing (lesson b05, docs/architecture/lesson-spec.md section 11). The demo
// reuses the lesson's Good one-count counter and its Bad variant that keeps a
// separate copy for the badge and for the big number, so the learner sees the
// drift and the single paint() that prevents it.
import {
  goodVanillaCounterVariant,
  twoPlacesDriftVariant,
} from '../../../lessons/beginner/b05-dom/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'two-displays-disagree',
  symptom: 'The same value is shown in two places, but the two displays disagree',
  plainSymptom: 'Two places on the page show different numbers for the same thing',
  category: 'state',
  causes: [
    {
      cause:
        'Two code paths each keep and update their own copy of the value by hand, so a change that updates one copy does not update the other. Later React lessons meet the same bug as two useState hooks (b09).',
      howToConfirm: [
        {
          tool: "Elements (this entry's demo)",
          steps: [
            'Select "Bad: two places drift", click "+1" twice and then "-1" once.',
            'The badge reads "Count: 2" while the big number reads "1". Click "Reset": the badge goes to 0 and the big number stays at 1.',
            'Select each display in the Elements panel and click "-1" again: only the big number\'s text changes, so only one copy was written.',
          ],
        },
        {
          tool: 'Console ($0) and breakpoints',
          steps: [
            'Select the badge in Elements and read $0.textContent in the Console; then select the big number and read $0.textContent. The two strings differ.',
            'Right-click the demo container in Elements and choose "Break on" > "subtree modifications", then click "-1": the debugger pauses only for the big number, which shows the badge\'s code path did not run.',
          ],
        },
      ],
      fix: 'Keep one copy of the value and write every display from it in one place: one count and one paint() called after every change. In React, hold the value in one component\'s state and let one render write both displays (b09).',
    },
  ],
  demo: { good: goodVanillaCounterVariant, bad: twoPlacesDriftVariant },
  concepts: ['ownership'],
  lessons: ['b05', 'b09'],
  learnMore: `I am learning React (beginner level). Explain why two places on the page show different numbers for the same thing. I understand variables, functions, the DOM and the idea that one value can be written into more than one element.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
