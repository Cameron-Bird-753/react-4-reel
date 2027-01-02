// Field Guide entry: typed text jumps to another row (lesson b15,
// docs/architecture/lesson-spec.md section 11 and the seed line "Typed text
// jumps to another row"). The demo reuses the lesson's Good product list and
// its Bad index-key list, so the learner sees the note stay with Tea Tin in one
// and move to another product in the other.
import {
  goodProductNotesVariant,
  indexKeysVariant,
} from '../../../lessons/beginner/b15-lists-keys/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'typed-text-jumps-row',
  symptom:
    'Typed text jumps to another row: a note, checkbox or selection typed in one item appears under a different item after the list is sorted, filtered or shortened.',
  plainSymptom: 'Typed text jumps to another row',
  category: 'lists',
  causes: [
    {
      cause:
        'The rows use the array index as the key, so React identifies a row by its position. Sorting, deleting or inserting changes which item sits at each position, but React keeps the DOM row, the input and its text where the position was. An uncontrolled input then shows the old text under the new item.',
      howToConfirm: [
        {
          tool: "this entry's demo and the sort button",
          steps: [
            'Select the Bad "index keys" variant and type "milk first" in the "Note for Tea Tin" field.',
            'Press "Sort by price": Tea Tin moves to the first row, but "milk first" now sits in the "Note for Dawn Watch" field.',
            'Select the Good variant, repeat the steps and check that the note stays with Tea Tin after the same sort.',
          ],
        },
        {
          tool: 'React DevTools Components panel',
          steps: [
            'Select a product row and read its key: with index keys the keys stay 0, 1 and 2 after a sort while the product headings change.',
            'With the Good list the key is the product id, such as "tea-tin", so the key moves with the product.',
            'Find the map call in the source and check what is passed to key: if it is the callback index, that is the bug.',
          ],
        },
      ],
      fix: 'Use the item\u2019s stable id as the key: key={product.id}, not key={index}. The id must be unique among siblings and must not change when the list is reordered. If the data has no id, give each item one when it is created.',
    },
  ],
  demo: { good: goodProductNotesVariant, bad: indexKeysVariant },
  concepts: ['identity'],
  lessons: ['b15', 'r05', 'r12'],
  scene: 'keys',
  learnMore: `I am learning React (beginner level). Explain why typed text jumps to another row in a list. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (index keys, and keys that are not stable), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
