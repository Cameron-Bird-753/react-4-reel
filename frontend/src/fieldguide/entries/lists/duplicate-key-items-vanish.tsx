// Field Guide entry: duplicate keys make items vanish (lesson b15,
// docs/architecture/lesson-spec.md section 11 and the seed line "Duplicate key
// warning, items vanish"). No demo: the duplicate comes from the data, so a
// small list plus the Console warning is enough to confirm it.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'duplicate-key-items-vanish',
  symptom:
    'React warns that two children have the same key, and one of the items disappears from the list or the wrong item shows another item\u2019s state.',
  plainSymptom: 'Duplicate key warning, items vanish',
  category: 'lists',
  causes: [
    {
      cause:
        'Two items feed the same key value. React uses the key as the identity of a row, so it cannot tell the two apart. Both may show at first, but after an update a row can be duplicated, left out or given the other row\u2019s state. This happens when a product id is repeated in the data, when a name is used as the key and two products share a name, or when a new item is given an id that already exists.',
      howToConfirm: [
        {
          tool: 'the Console',
          steps: [
            'Read the warning: React says it encountered two children with the same key and prints the duplicated value, for example "Encountered two children with the same key, `tea-tin`".',
            'Add, remove or reorder items, then compare the items in the data with the rows on screen: rows can be missing, doubled or show another row\u2019s state.',
          ],
        },
        {
          tool: 'React DevTools Components panel',
          steps: [
            'Select the list and inspect its children keys: two rows share the same key string.',
            'Check where the data comes from and whether the field used as the key is guaranteed unique; a name or a title is often not.',
          ],
        },
      ],
      fix: 'Use a value that is unique among the siblings, such as a database id or a generated id created when the item is added. If the data has no unique field, generate one for each item once and keep it when the item is edited; never fall back to the array index or a random value.',
    },
  ],
  concepts: ['identity'],
  lessons: ['b15'],
  learnMore: `I am learning React (beginner level). Explain duplicate list keys and why items vanish. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a repeated id, and a name used as a key), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
