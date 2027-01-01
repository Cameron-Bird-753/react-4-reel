// Field Guide entry: an optimistic update that is never rolled back
// (docs/architecture/lessons-m16-spec.md section a07 "Field Guide" and the
// seed line "Optimistic update not rolled back on failure"). The demo reuses
// the lesson's Good settings form and its no-rollback Bad variant, so the
// learner sees the rejected name stay on screen.
import {
  goodSettingsVariant,
  noRollbackVariant,
} from '../../../lessons/advanced/a07-actions/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'optimistic-not-rolled-back',
  symptom:
    'The new name stays after a failed save: the form shows the value you just typed even though the server rejected it, because the optimistic write replaced the saved value and nothing put it back.',
  plainSymptom: 'The new name stays after a failed save',
  category: 'async',
  causes: [
    {
      cause:
        'The handler writes the new value into the same state that holds the saved value, before the request has answered. When the request fails, the catch block records the error but there is no separate committed value left to restore, so the optimistic guess becomes the state that stays on screen.',
      howToConfirm: [
        {
          tool: 'This entry’s demo and its Timeline',
          steps: [
            'Select the Bad "a name that never rolls back" variant, switch on "Server rejects the save" and save a new name.',
            'The name changes at once, the request fails, and the error line appears while the name stays wrong.',
            'The Timeline shows the optimistic state update, then the failed request, then an update for the error only; no commit restores the saved name.',
          ],
        },
        {
          tool: 'Requests and React DevTools',
          steps: [
            'Confirm the save really failed: the demo shows the rejection message (its requests are simulated, so the Network panel stays empty; in a real app the Network panel shows the failed request).',
            'Open React DevTools > Components and select the form: the name state holds the rejected value after the failure instead of the last saved name.',
            'Read the catch block: it sets an error but never restores the previous value.',
          ],
        },
      ],
      fix: 'Keep the committed value separate from the value shown while the save is pending. In React 19, pass the committed name to useOptimistic and return the previous name from the action when the request fails, so React discards the temporary value. Without useOptimistic, save the previous value before the optimistic write and restore it in the catch block.',
    },
  ],
  demo: { good: goodSettingsVariant, bad: noRollbackVariant },
  versions: {
    same: 'The optimistic write happens before the request answers in both versions, and the code is responsible for the rollback; React only keeps the UI in step with the state the code gives it.',
    changed: {
      r18: `const previous = name;
setName(next);              // optimistic
try {
  await save(next);
} catch {
  setName(previous);        // restore by hand
}`,
      r19: `const [optimisticName, setOptimisticName] = useOptimistic(savedName);
async function saveName(previous, formData) {
  setOptimisticName(formData.get('name'));
  try {
    return { name: await save(formData), error: null };
  } catch {
    return { name: previous.name, error: 'Save failed.' };
  }
}`,
      note: 'useOptimistic drops the temporary value when the action settles without a new committed value, so the action only has to return the previous name on failure. In React 18 the same rollback is a line of code in the catch block.',
    },
    newIn19: true,
    source: 'https://react.dev/reference/react/useOptimistic',
  },
  concepts: ['async-order'],
  lessons: ['a07', 'a12'],
  learnMore: `I am learning React (advanced level). Explain why an optimistic update is not rolled back when a save fails. I understand state, controlled inputs, promises and async functions.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a missing restore in the catch block, and a failed action that returns no committed value), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
