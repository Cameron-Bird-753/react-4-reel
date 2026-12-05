// Field Guide entry: React stops with a hook-count error (lesson b07,
// docs/architecture/lesson-spec.md section 11). The demo reuses the lesson's
// Good two-counter demo and its Bad variant that calls the counter as a plain
// function, so the counter's useState lands in the parent and the toggle changes
// the parent's hook count.
import {
  calledAsFunctionVariant,
  goodReactCounterVariant,
} from '../../../lessons/beginner/b07-jsx-to-dom/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'hooks-count-changed',
  symptom:
    'The Console says "Rendered more hooks than during the previous render" or "Rendered fewer hooks than expected", and the component stops rendering',
  plainSymptom: 'Error: rendered fewer or more hooks than expected',
  category: 'errors',
  causes: [
    {
      cause:
        'A component is called as a plain function instead of being rendered as an element, so its hooks are counted in the caller\'s hook list. Showing or hiding the called function then changes the caller\'s hook count, and React stops the render.',
      howToConfirm: [
        {
          tool: "Console and React DevTools (this entry's demo)",
          steps: [
            'Select "Bad: component called as a function" and click "Show counter".',
            'The error box and the red Console line name the hook change: "Rendered more hooks than during the previous render." Read the component stack under it to the first frame in your own code, which is the parent.',
            'Open React DevTools > Components: there is no Counter component under the parent. The parent\'s Hooks panel gains a second state hook when the counter is shown, which is the count React compares between renders.',
          ],
        },
        {
          tool: 'Sources breakpoint',
          steps: [
            'Set a breakpoint on the line that writes Counter({ label: \'Cups\' }) and click "Show counter".',
            'Step over the call: the useState call inside the Counter function runs while the parent is rendering, so the Scope pane shows the parent\'s render, not a Counter render.',
          ],
        },
      ],
      fix: 'Render the component as an element, <Counter label="Cups" />, instead of calling Counter(...). React then creates a separate instance with its own stable hook list; the Good variant shows the same component used twice that way.',
    },
    {
      cause:
        'A hook is called behind a condition, in a loop whose length changes, or after an early return, so some renders call fewer or more hooks than others.',
      howToConfirm: [
        {
          tool: 'Console component stack',
          steps: [
            'Read the component stack under the error to find the component whose hook count changed.',
            'Read that component top to bottom: a useState/useEffect that sits inside an if, a loop or after a return only runs on some renders.',
          ],
        },
        {
          tool: 'React DevTools > Components',
          steps: [
            'Select the component and watch its Hooks panel while you trigger each state.',
            'The number of listed hooks changes between renders, which matches the error. Move the hook above the condition, or split the conditional part into its own component.',
          ],
        },
      ],
      fix: 'Call every hook unconditionally at the top of the component, in the same order on every render. If only part of the UI needs a hook, move that part into a child component that mounts and unmounts as a whole.',
    },
  ],
  demo: { good: goodReactCounterVariant, bad: calledAsFunctionVariant },
  concepts: [],
  lessons: ['b07'],
  learnMore: `I am learning React (beginner level). Explain the error "Rendered fewer or more hooks than expected". I understand components, props, state, and that a component is a function.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
