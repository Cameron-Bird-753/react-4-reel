// Field Guide entry: the error points into code you never wrote (lessons b06
// and r09, docs/architecture/lesson-spec.md section 11). The demo reuses the lesson's
// Good order and its typo-in-the-add Bad variant, which catches the TypeError
// and shows the message and the first stack lines in a box.
import {
  goodOrderTotalVariant,
  typoCrashesAddVariant,
} from '../../../lessons/beginner/b06-debug-kit-1/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'stack-trace-reading',
  symptom:
    'The Console error names a framework or library file, and the code you wrote never appears on the first line',
  plainSymptom: 'The error points into code you never wrote',
  category: 'errors',
  causes: [
    {
      cause:
        'The stack mixes your code with library code. If a library function threw, its frames stand above your first line: your line called it. If your own line threw, as in this demo, it is the first frame. The frames below it are its callers. So the line to open is the first frame that names your code.',
      howToConfirm: [
        {
          tool: "Console and stack trace (this entry's demo)",
          steps: [
            'Select "Bad: typo crashes the add" and click "Add Jam".',
            'Read the box "What the Console shows": the first line is the message, and the lines under it are the first four stack frames.',
            'Find the first frame that names a file you wrote: it is addItem in the Bad file, on the line that reads .price. The frames below it are the click handler that called it and then React handling the click.',
          ],
        },
        {
          tool: 'Sources: pause on caught exceptions',
          steps: [
            'In Sources, tick "Pause on caught exceptions" (the demo catches this error) and click "Add Jam" again. If it stops inside React code first, resume.',
            'The debugger pauses on the line that threw, before the catch runs; the Scope pane shows product as undefined and productId as "jamm".',
            'Step over the line to watch the throw and the catch, then untick "Pause on caught exceptions".',
          ],
        },
      ],
      fix: 'Read the stack from the top and stop at the first frame that names your file, then fix that line. Here the id "jamm" does not exist in the fixture, so changing it to "jam" gives the lookup a product before .price is read.',
    },
  ],
  demo: { good: goodOrderTotalVariant, bad: typoCrashesAddVariant },
  concepts: [],
  lessons: ['b06', 'r09'],
  scene: 'error-stack',
  learnMore: `I am learning React (beginner level). Explain how to read a stack trace and find the line in my own code that caused an error. I understand functions, the DOM, and the idea that a call can happen deep inside other calls.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
