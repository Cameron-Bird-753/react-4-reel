// Field Guide entry: state leaks into the wrong item after a reorder (lesson
// b15, docs/architecture/lesson-spec.md section 11 and the seed line "State
// leaks into the wrong item after reorder"). No demo: the lesson's index-key
// demo shows the same mismatch, and this entry explains the state-level cause.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'state-leaks-wrong-item',
  symptom:
    'After a list is reordered, a row shows another item\u2019s state: an edited value, a checked box or an open editor appears on the wrong item even though the data looks right.',
  plainSymptom: 'State leaks into the wrong item',
  category: 'state',
  causes: [
    {
      cause:
        'The state lives above the item, for example one editing flag or one draft string for the whole list, and it is addressed by the item\u2019s position. When the order changes, position 2 now holds a different item, so the state that belonged to the old item is read as the new one\u2019s. The value is not corrupted; it is attached to the position instead of the item.',
      howToConfirm: [
        {
          tool: 'React DevTools Components panel',
          steps: [
            'Find the component that owns the value with the hooks list, then use "rendered by" to see which component passes it down.',
            'Change the value on one item, reorder the list and select the row that now shows it: the owning state is at the list level, not inside the row.',
            'Check whether the row is addressed by index (an array position) rather than by the item id.',
          ],
        },
        {
          tool: 'the row keys',
          steps: [
            'Read the key on each row in React DevTools: with index keys the key stays with the position while the item changes.',
            'Type in a row, sort the list and watch which key keeps the typed value; that is the row whose identity is the position.',
          ],
        },
      ],
      fix: 'Keep state as close to the item as possible: let each row component own its draft and give the row key={item.id}, so React moves the state with the item. When one component must own state for many items, key it by the item id (a map from id to value, or an id on each entry), never by the array position.',
    },
    {
      cause:
        'Index keys are used together with per-row component state. React matches the row at a position to the old row at that position, so the item component instance keeps its state while the data item changes underneath it. Reordering therefore hands one item\u2019s state to another.',
      howToConfirm: [
        {
          tool: 'React DevTools and the DOM panel',
          steps: [
            'Select a row, note its key and its state, then sort: the same key and state appear on a row with a different item name.',
            'In the DOM panel the row is reused rather than moved, which confirms that the identity is the position.',
          ],
        },
      ],
      fix: 'Key the row with the item id: key={item.id}. React then moves the existing row and its state with the item, so a reorder cannot move state to another item.',
    },
  ],
  concepts: ['identity', 'ownership'],
  lessons: ['b15'],
  learnMore: `I am learning React (beginner level). Explain why state leaks into the wrong item after a list is reordered. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a list-level draft keyed by position, and index keys with per-row state), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
