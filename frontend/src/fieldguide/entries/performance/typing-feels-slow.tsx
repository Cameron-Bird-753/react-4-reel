// Field Guide entry: typing feels slow because the heavy result is rebuilt in
// the same render as the keystroke, or because the input's own state was put
// in a transition (docs/architecture/lesson-spec.md section 11, the
// fieldguide-seed.md line "Typing feels slow" and lessons-m15-spec.md section
// a05). The demo reuses the a05 Good filter chart and the Bad blocking filter,
// so the learner can compare the same heavy list with and without a deferred
// value and a transition.
import {
  blockingFilterVariant,
  goodFilterVariant,
} from '../../../lessons/advanced/a05-transitions/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'typing-feels-slow',
  symptom:
    'Typing in a filter or search box feels slow: the characters appear late or in bursts, the cursor lags behind the keyboard, and a Profiler commit or a Performance-panel long task contains the expensive list that the filter feeds. In the worst case typed letters go missing.',
  plainSymptom: 'Typing feels slow',
  category: 'performance',
  causes: [
    {
      cause:
        'The expensive list or calculation is rebuilt in the same render as the input. The keystroke schedules a render of the component that owns the text, and that render also pays for the whole list, so React cannot commit the new text until the list has been rendered.',
      howToConfirm: [
        {
          tool: 'the input delay meter (lesson a05)',
          steps: [
            'Open the a05 Good filter, type a few characters and read the delay meter: it stays near zero while the chart list dims and catches up.',
            'Switch to the Bad "the blocking filter" variant and type the same characters: the meter reads tens of milliseconds (about one chart build) on every keystroke, and the text in the box appears only after the chart work.',
          ],
        },
        {
          tool: 'React DevTools Profiler',
          steps: [
            'Record one keystroke in the Bad variant and open the first commit: one long render contains both the input and the list. A second long commit follows for the delay meter.',
            'Compare with the Good variant: the urgent commit is short and contains the input, and the list arrives in a separate background commit.',
          ],
        },
        {
          tool: 'Performance panel',
          steps: [
            'Record a few keystrokes and read the long tasks: each keystroke is one long task that includes the list work, so the input painting waits for it.',
          ],
        },
      ],
      fix: 'Keep the input urgent and move the expensive result to a deferred value: const deferred = useDeferredValue(text), compute the list from deferred, and make the urgent render cheap when deferred has not changed (useMemo keyed by deferred, or a memoised child component). Show the stale result dimmed with an "updating..." note so the learner knows it is about to change. A transition around the list update does the same job when the expensive part is a state change rather than a calculation.',
    },
    {
      cause:
        'The input\'s own state is updated inside startTransition or the input is fed useDeferredValue(text). The character is then part of the work that is allowed to wait, so the controlled input keeps the old string until the transition commits. A key pressed in that gap is added to the old text, and earlier letters are lost.',
      howToConfirm: [
        {
          tool: 'the demo on screen (lesson a05)',
          steps: [
            'In the Bad "transition for the input" variant, press two or three keys almost at once: "Keystrokes delivered" counts every key while "Text in the box" loses letters, and the status line says "Input updating..." while it waits.',
            'Compare with the Good variant, where the same keystrokes appear in the box immediately.',
          ],
        },
        {
          tool: 'React DevTools Profiler and Timeline',
          steps: [
            'Record one keystroke: the urgent commit contains the keystroke counter but not the new input text; the text arrives in a later commit with the chart.',
            'Look for the isPending flag on the input owner: it is true while the input itself is waiting.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the input onChange handler and check which state owns value: if that state is set inside startTransition, the input is non-urgent.',
            'Check whether value is a deferred value: useDeferredValue belongs on the expensive result, not on the string the controlled input displays.',
          ],
        },
      ],
      fix: 'Call the input\'s setter directly in the event handler so the text commits urgently, and defer only the expensive result that depends on it. If a draft value is needed, keep a separate urgent draft state and use the deferred value or transition only for the list. Do not wrap the input state in startTransition, and do not pass useDeferredValue(text) to value.',
    },
  ],
  demo: { good: goodFilterVariant, bad: blockingFilterVariant },
  concepts: [],
  lessons: ['a05', 'a12'],
  learnMore: `I am learning React (advanced level). Explain why typing feels slow in a React filter and how useDeferredValue and useTransition fix it. I understand components, props, state, rendering, the commit phase and keys.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (the heavy list rebuilt on every keystroke, and the input's own state put in a transition), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
