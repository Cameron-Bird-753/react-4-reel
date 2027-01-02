// Field Guide entry: the first debugging entry of lesson b01
// (docs/architecture/lesson-spec.md section 11). The demo reuses the lesson's
// Good greeting and its typo-in-the-key Bad variant, which throws
// `TypeError: Cannot read properties of undefined`.
import {
  goodGreetingVariant,
  typoInKeyVariant,
} from '../../../lessons/beginner/b01-reading-code/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'cannot-read-properties-of-undefined',
  symptom: 'Click does nothing; Console says Cannot read properties of undefined',
  plainSymptom: 'Click does nothing and the Console is red',
  category: 'errors',
  causes: [
    {
      cause: 'The property name is misspelled, so the value that is read is undefined',
      howToConfirm: [
        {
          tool: "Console (this entry's demo)",
          steps: [
            'Select "Bad: typo in the key" and click "Load saved name".',
            "The greeting stays unchanged, and the red line says Cannot read properties of undefined (reading 'trim'). It names the string method, not the misspelled key.",
            'Click the file:line link at the end of the message; Sources opens the line that threw.',
          ],
        },
        {
          tool: 'Sources',
          steps: [
            'Read the opened line: data.nmae reads a key the data does not have, so the value is undefined, and .trim() is called on it.',
            'Open the Good variant and turn on Diff vs Good: the same line reads data.name there.',
          ],
        },
      ],
      fix: 'Correct the property name (data.nmae becomes data.name), so the read returns a string before the method runs. A type for the parsed data turns the typo into a compile error instead; b08 adds types.',
    },
    {
      cause: 'The data is not there yet, so the property is read before it exists',
      howToConfirm: [
        {
          tool: 'Console',
          steps: [
            'Put console.log(data) on the line before the failing property read and click again.',
            'If the logged value is undefined, null or an empty object, the read ran before the data was assigned or before a response arrived.',
            'Follow the value back to where it is set: state often starts empty, and a fetch result only exists after the request resolves.',
          ],
        },
        {
          tool: 'Sources',
          steps: [
            'Set a breakpoint on the failing line and reload; read the data variable in the Scope pane.',
            'Step over the line that assigns the data: if the value is still empty, the code that should fill it has not run yet.',
          ],
        },
      ],
      fix: 'Only read the property after the data exists (render a loading state first), or read it where it runs after the data arrives, instead of on first render.',
    },
  ],
  demo: { good: goodGreetingVariant, bad: typoInKeyVariant },
  concepts: [],
  lessons: ['b01', 'b06'],
  scene: 'seven-steps',
  learnMore: `I am learning React (beginner level). Explain the TypeError "Cannot read properties of undefined". I understand components, functions, props and state.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
