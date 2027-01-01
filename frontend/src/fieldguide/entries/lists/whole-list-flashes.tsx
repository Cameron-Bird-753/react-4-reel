// Field Guide entry: the whole list flashes on every update (lesson b15,
// docs/architecture/lesson-spec.md section 11 and the seed line "Whole list
// flashes on every update"). No demo: the flash is clearest in the lesson's
// random-key demo, and this entry explains the cause and the check.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'whole-list-flashes',
  symptom:
    'The whole list flashes on every update: every row is removed and added again when something re-renders, and inputs inside the rows lose focus after one keystroke.',
  plainSymptom: 'Whole list flashes on every update',
  category: 'lists',
  causes: [
    {
      cause:
        'The key is a value that changes on every render, such as Math.random(), Date.now() or an object created in render. React sees a new identity for every row, cannot match any old row to a new one, and unmounts the old rows before mounting the new ones. The DOM nodes are rebuilt, so focus, uncontrolled text and any other DOM state disappear.',
      howToConfirm: [
        {
          tool: 'the DOM panel of lesson b15\'s demo',
          steps: [
            'Select the Bad "random keys" variant, open the DOM panel and type in "Filter products": every row is removed and added on each keystroke.',
            'Compare with the Bad "index keys" variant: no row is removed after a sort, because React matches the positions.',
            'Select the Good variant and sort: the panel logs only the moved rows as removed and added, which is how a move shows up there. Their text does not change, and typing in a note adds or removes no rows.',
          ],
        },
        {
          tool: 'React DevTools Components panel and the Timeline',
          steps: [
            'Read each row\u2019s key on two consecutive renders: with Math.random() every key differs.',
            'If each row is its own component, the React Profiler and this lab\'s Timeline show the rows mounting again on every keystroke; plain li rows show only in the DOM panel.',
          ],
        },
      ],
      fix: 'Use a stable, unique id as the key, such as key={item.id}. Generate the value once when the item is created and never inside render; do not use Math.random(), Date.now() or a new object as the key.',
    },
  ],
  concepts: ['identity'],
  lessons: ['b15'],
  learnMore: `I am learning React (beginner level). Explain why the whole list flashes on every update. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a random key, and a key built from a new object or timestamp), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
