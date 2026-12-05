// Field Guide entry: updating an object loses its other fields (lesson b12,
// docs/architecture/lesson-spec.md section 11 and the seed line "Updating
// nested object loses other fields"). No demo: the section lists the entry
// without one, so the causes are confirmed with the State tab and React
// DevTools.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'nested-object-loses-fields',
  symptom:
    'Updating one field of an object drops the other fields: a form loses the value it did not touch, or a page shows a missing email, title or address after an edit.',
  plainSymptom: 'Updating an object loses its other fields',
  category: 'state',
  causes: [
    {
      cause:
        'The update replaces the object with a brand-new one that has only the changed field: setProfile({ name }). The setter receives a new reference, so React renders, but the object in state no longer has the fields the old one had.',
      howToConfirm: [
        {
          tool: 'React DevTools hooks',
          steps: [
            'Select the component in React DevTools > Components and read the profile hook before the edit: it has a name and an email.',
            'Make the edit and read the hook again: it now has only a name, which matches what the form shows.',
            'Check the handler: it passes a new object literal with one property instead of a copy of the old object.',
          ],
        },
        {
          tool: 'State tab and console.log',
          steps: [
            'In the State & leaks panel, watch the hook value change with the action: a field that was present is gone afterwards.',
            'Log the previous object and the new one in the handler: the second log has fewer keys, so the update dropped them rather than overwriting one.',
          ],
        },
      ],
      fix: 'Copy the previous object and overwrite only the field that changed: setProfile({ ...profile, name }). The spread keeps every other field and gives React a new reference.',
    },
    {
      cause:
        'The spread is only one level deep: setUser({ ...user, address: { city } }) copies the top-level fields but replaces the whole address object, so address.street disappears. Spread copies the outer object and keeps the nested objects by reference, which is easy to misread as a full copy.',
      howToConfirm: [
        {
          tool: 'React DevTools hooks',
          steps: [
            'Read the user hook before the edit and note the nested address object with both fields.',
            'Make the edit and read the hook again: the address object now has only the field the handler wrote.',
            'Inspect the handler: the spread is at one level, and the nested object is written as a fresh literal.',
          ],
        },
        {
          tool: 'Console',
          steps: [
            'Log user.address before and after the update: the property that the code did not write is missing after it.',
            'Repeat the update with a nested spread at every level that changes and log again: both fields stay.',
          ],
        },
      ],
      fix: 'Spread at every level that changes: setUser({ ...user, address: { ...user.address, city } }). Build the nested object from its previous value, not from a fresh literal.',
    },
  ],
  concepts: ['snapshot'],
  lessons: ['b12'],
  learnMore: `I am learning React (beginner level). Explain why updating one field of an object can lose the other fields, and how to update objects correctly. I understand components, state, objects and spreading.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (replacing the object, and spreading only one level of a nested object), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
