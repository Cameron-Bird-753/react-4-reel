// Field Guide entry: a value on screen is one step behind (lesson b12,
// docs/architecture/lesson-spec.md section 11 and the seed line "Value on
// screen is one step behind"). The demo reuses the lesson's Good counter and
// its Bad variant that reads the same count three times, so the learner sees
// three setState calls that all start from the old value.
import {
  goodCounterVariant,
  plusThreeIsOneVariant,
} from '../../../lessons/beginner/b12-usestate/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'value-one-step-behind',
  symptom:
    'A value on screen is one step behind: a handler reads the state it has just set and gets the old value, or several updates in one click add up to one instead of their sum.',
  plainSymptom: 'A value is one step behind',
  category: 'rendering',
  causes: [
    {
      cause:
        'The code reads state that a setter is meant to change, in the same render as the call. Calling the setter only queues an update; the variable still holds the value of this render, so the next line, the rest of the handler and every handler created in that render keep seeing the old value.',
      howToConfirm: [
        {
          tool: "this entry's demo, the Timeline and the State tab",
          steps: [
            'Select "Bad: +3 adds only one" and click "+3": the count line shows 1 after one click.',
            'Pause the Timeline and reveal the lines: the click queues three setState lines, and each one reads from 0 to 1. One render follows all three.',
            'Open the State tab: there is one count hook and it holds 1, not 3. Switch to the Good variant, click "+3" and watch the count reach 3.',
          ],
        },
        {
          tool: 'React DevTools and console.log placement',
          steps: [
            'Select the component in React DevTools > Components and read the count hook: it shows the value the last render used.',
            'Put console.log(count) directly after three setter calls in the handler, then click: it prints the old value, because no render has happened yet.',
            'Add the same log at the top of the component body: it prints the new value after the commit, which shows that the value arrives with the next render, not with the call.',
          ],
        },
      ],
      fix: 'Pass an updater function to the setter (setCount((value) => value + 1)) so React applies each step to the result of the previous one. When the follow-up work needs the new value, do it in the next render (or compute it locally before setting state) instead of reading the state right after the call.',
    },
    {
      cause:
        'A handler or an effect created in an earlier render still closes over that render\'s state, so it keeps reading an old value even after several updates have been committed. This is the stale-closure form of the same snapshot rule.',
      howToConfirm: [
        {
          tool: 'Timeline and the Scope pane',
          steps: [
            'Trigger the update and watch the render and commit lines: the value on screen is new, so the state did reach the next render.',
            'Trigger a callback that was created earlier and kept (a timer, a listener or a memoised handler) and logs a value: the log shows the old value from the render that created it.',
            'Set a breakpoint inside the handler and open the Scope/Closure section: the captured binding is the old one while the state outside is current.',
          ],
        },
      ],
      fix: 'Recreate the handler in the render that has the value it needs, so it captures the current snapshot; or handle the value in an effect that depends on it, so the effect runs again when the value changes.',
    },
  ],
  demo: { good: goodCounterVariant, bad: plusThreeIsOneVariant },
  concepts: ['snapshot'],
  lessons: ['b12'],
  learnMore: `I am learning React (beginner level). Explain why a value on screen is one step behind and why several updates in one click add up to one. I understand components, state, event handlers and re-rendering.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (reading the same state several times, and a handler that captured an old value), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
