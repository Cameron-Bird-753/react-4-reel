// Field Guide entry: a stray 0 appears where a list should be (lesson b07,
// docs/architecture/lesson-spec.md section 11). The demo reuses the lesson's
// Good two-counter demo and its Bad variant whose empty cup list prints
// cups.length (the number 0) because && returns its left side.
import {
  goodReactCounterVariant,
  zeroOnScreenVariant,
} from '../../../lessons/beginner/b07-jsx-to-dom/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'zero-on-screen',
  symptom:
    'A stray 0 is shown on the page where a list, a panel or a section should be, with no error in the Console',
  plainSymptom: '0 appears on screen',
  category: 'rendering',
  causes: [
    {
      cause:
        'The JSX writes {items.length && <List />}. When the list is empty, items.length is the number 0, && returns that number unchanged, and React renders it as a text node; a non-zero number is true, so a filled list renders the list element instead.',
      howToConfirm: [
        {
          tool: "Elements panel (this entry's demo)",
          steps: [
            'Select "Bad: zero on screen": the cup list is empty and a bare 0 stands where the list should be.',
            'Right-click the 0 and choose Inspect: the Elements panel shows it as a text node, a child of the div, beside no element.',
            'Click "Add two cups": the text node is replaced by the <ul> with both cups. Click "Empty the list" again and the text node returns.',
          ],
        },
        {
          tool: 'Console and the component code',
          steps: [
            'Read the rendering expression: if the left side of && is a number (a length, a count, an index), the empty case renders that number.',
            'Log the left side (console.log(items.length)) when the list is empty: the value 0 is exactly what appears on the page, which confirms the expression, not the data, is the cause.',
          ],
        },
      ],
      fix: 'Compare first, {items.length > 0 && <List />}, or use a ternary with an explicit empty branch. false, null and undefined render nothing; the number 0 is a valid React child, which is why it shows up.',
    },
  ],
  demo: { good: goodReactCounterVariant, bad: zeroOnScreenVariant },
  concepts: [],
  lessons: ['b07', 'b20'],
  learnMore: `I am learning React (beginner level). Explain why a stray 0 appears on the page when a list is empty, and how && renders its left side. I understand components, JSX and props.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
