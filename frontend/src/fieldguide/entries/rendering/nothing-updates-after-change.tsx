// Field Guide entry: nothing on screen updates after a change (lesson b12,
// docs/architecture/lesson-spec.md section 11 and the seed line "Nothing
// updates after a change"). The demo reuses the lesson's Good counter and its
// Bad variant that pushes into the array already in state and sets the same
// array again, so the learner sees the data change while the list stays put.
import {
  goodCounterVariant,
  mutateArrayVariant,
} from '../../../lessons/beginner/b12-usestate/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'nothing-updates-after-change',
  symptom:
    'A list or an object on screen does not change after an update, while the data in the hook already contains the change; the page only catches up after some unrelated re-render.',
  plainSymptom: 'Nothing updates after a change',
  category: 'rendering',
  causes: [
    {
      cause:
        'The update changes state in place: push, splice or a property assignment edits the array or object that is already in state, and then the setter receives that same reference. React compares the next value with the current one by reference, sees they are equal, and skips the render.',
      howToConfirm: [
        {
          tool: "this entry's demo and the Timeline",
          steps: [
            'Select "Bad: mutate the array", type a todo and click "Add todo": the list on screen does not change.',
            'Read the Timeline for that click: the setState line shows the same array as from and to. Render and commit lines may follow, but nothing on screen changes.',
            'Click "Force a render": an unrelated state change renders the mutated array, and the item appears, which shows the data was changed without a render.',
          ],
        },
        {
          tool: 'React DevTools hooks and the State tab',
          steps: [
            'Select the component in React DevTools > Components and open its hooks: the items hook already contains the new item.',
            'Compare that with the list on screen: the hook and the page disagree, so the value changed but no render used it.',
            'In the Good variant, do the same action: the items hook becomes a new array and the list updates in the render that follows.',
          ],
        },
      ],
      fix: 'Build a new value instead of changing the old one: setItems([...items, item]) for an array, setProfile({ ...profile, name }) for an object. The new reference is what makes React render, and the spread keeps the items and fields you did not change.',
    },
    {
      cause:
        'The value that changes is a plain local variable or a mutated prop, not state. Changing a local variable does not ask React to render, and a prop belongs to the parent, so the child\'s edit is either lost at the next render or shown only by accident.',
      howToConfirm: [
        {
          tool: 'Timeline and the hook list',
          steps: [
            'Perform the action and look for a setState line in the Timeline: there is none, which means nothing asked React to render.',
            'Select the component in React DevTools and read its hooks: the value is not a hook value at all, so React does not track it.',
            'Move the value into useState in the owner and repeat the action: the setState line and the render appear, and the screen updates.',
          ],
        },
      ],
      fix: 'Keep every value the screen shows in state, in the component that owns it, and update it with its setter. Do not write to props and do not keep interactive values in local variables.',
    },
  ],
  demo: { good: goodCounterVariant, bad: mutateArrayVariant },
  concepts: ['snapshot'],
  lessons: ['b12'],
  learnMore: `I am learning React (beginner level). Explain why nothing updates after a change when state is mutated in place or kept in a plain variable. I understand components, state, arrays, objects and re-rendering.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (mutating an array or object in state, and keeping the value in a local variable), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
