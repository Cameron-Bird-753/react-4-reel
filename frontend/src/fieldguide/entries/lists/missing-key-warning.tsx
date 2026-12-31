// Field Guide entry: the missing-key warning (lesson b15,
// docs/architecture/lesson-spec.md section 11 and the seed line "Each child
// should have a unique key" warning). The demo reuses the lesson's Good product
// list and its Bad list without keys, so the Console warning and the positional
// match can be seen together.
import {
  goodProductNotesVariant,
  missingKeyVariant,
} from '../../../lessons/beginner/b15-lists-keys/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'missing-key-warning',
  symptom:
    'React warns in the Console that each child in a list should have a unique "key" prop, and the rows can show the wrong state because React falls back to matching them by position.',
  plainSymptom: 'Missing key warning',
  category: 'lists',
  causes: [
    {
      cause:
        'The elements returned from map have no key. React cannot tell which new child is which old child, so it matches them by position and logs the development warning. The list still renders, which is why the missing key is easy to ignore until a sort or delete moves state into the wrong row.',
      howToConfirm: [
        {
          tool: "this entry's demo and the Console",
          steps: [
            'Select the Bad "missing key" variant and read the Console: React logs "Each child in a list should have a unique key prop" and "Check the render method of `MissingKey`".',
            'Type a note in Tea Tin, then press "Sort by price": the note follows the old position, the same result as index keys.',
            'Select the Good variant and compare the Console: no warning, and the note stays with Tea Tin.',
          ],
        },
        {
          tool: 'React DevTools Components panel',
          steps: [
            'Select a product row and check its key: the rows have none, so the panel shows the row with no key.',
            'Find the map call in the source; the element it returns needs key={product.id}.',
          ],
        },
      ],
      fix: 'Add key={item.id} to the element returned by map, using a stable id that is unique among the siblings. Do not use the index or a random value as a replacement.',
    },
    {
      cause:
        'The key is on the wrong element: a key on a component or an inner element that is not the direct child of the array does not identify the list item. React still sees the outer children as unkeyed, so the warning stays and rows are matched by position.',
      howToConfirm: [
        {
          tool: 'the source of the map call',
          steps: [
            'Read the function passed to map from its return value inward: React wants the key on the element that map returns, not on an element nested inside it.',
            'If the returned element is a fragment or a wrapper, the key belongs on that fragment or wrapper, not only on the content inside it.',
            'Move the key to the returned element and check that the Console warning disappears and the note stays with its product after a sort.',
          ],
        },
        {
          tool: 'React DevTools Components panel',
          steps: [
            'Select the list children in the Components panel and read their keys: the unkeyed wrapper shows no key even though an inner node has one.',
            'After moving the key to the wrapper, the same row shows the product id.',
          ],
        },
      ],
      fix: 'Put the key on the exact element that map returns, whether that is a component, a fragment or a host element such as <li>. Keys on nested elements do not count as keys for the list.',
    },
  ],
  demo: { good: goodProductNotesVariant, bad: missingKeyVariant },
  concepts: ['identity'],
  lessons: ['b15'],
  learnMore: `I am learning React (beginner level). Explain the "each child in a list should have a unique key" warning. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (no key, and a key on the wrong nested element), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
