// Field Guide entry: changing a copy also changes the original (lesson b02,
// docs/architecture/lesson-spec.md section 11). The demo reuses the lesson's
// Good team card and its same-object Bad variant, so the learner sees the
// shared reference and the shared nested array.
import {
  goodTeamCardVariant,
  sameObjectVariant,
} from '../../../lessons/beginner/b02-values-references/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'copy-changes-original',
  symptom: 'Renaming or adding to a copied object also changes the original',
  plainSymptom: 'Changing a copy also changes the original',
  category: 'state',
  causes: [
    {
      cause: 'Assignment copies the reference, so the new name points at the same object',
      howToConfirm: [
        {
          tool: "Console (this entry's demo)",
          steps: [
            'Select "Bad: same object" and click "Copy and rename".',
            'The original and the copy show the same new title and the same tags, and the output says original === copy: true.',
            'In your own copy of the code, log JSON.stringify of both names after the change: the two lines are identical because there is one object.',
          ],
        },
        {
          tool: 'Sources',
          steps: [
            'Find the line that creates the copy: it reads const copy = original, with no braces.',
            'Set a breakpoint after the rename and read original and copy in the Scope pane: both point at the same object.',
          ],
        },
      ],
      fix: 'Make a real copy before changing it: const copy = { ...original }, and copy every nested array or object you change, e.g. tags: [...original.tags]. A deep copy such as structuredClone(original) shares nothing.',
    },
    {
      cause: 'A spread copies only the top level, so nested arrays and objects are still shared',
      howToConfirm: [
        {
          tool: "Lesson b02's demo and the Console",
          steps: [
            'Open lesson b02, select "Bad: shallow copy" and click "Copy and rename".',
            'The titles differ, but both tag lists contain the new tag, and the output says original.tags === copy.tags: true.',
            'In your own code, log original.tags === copy.tags after the spread: true means the array is shared.',
          ],
        },
        {
          tool: 'Sources',
          steps: [
            'Read the copy line: const copy = { ...original } copies the outer object only.',
            'Follow the tags property in both objects in the Scope pane: both show the same array reference.',
          ],
        },
      ],
      fix: 'Copy the nested value too (tags: [...original.tags], or another spread for a nested object), or use structuredClone(original) for a deep copy. Then check the nested === answer: it should be false.',
    },
  ],
  demo: { good: goodTeamCardVariant, bad: sameObjectVariant },
  concepts: ['identity'],
  lessons: ['b02'],
  learnMore: `I am learning React (beginner level). Explain why changing a copied object also changes the original. I understand objects, arrays, assignment and the === check.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
