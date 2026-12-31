// Field Guide entry: React stops with a hook-count error (lessons b07 and i08,
// docs/architecture/lesson-spec.md section 11). The demo reuses lesson i08's
// Good custom-hook demo and its Bad variant that calls useState inside an if,
// so the toggle changes the component's hook list and React throws.
import {
  goodUseOnlineStatusVariant,
  hookInConditionVariant,
} from '../../../lessons/intermediate/i08-custom-hooks/variants';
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
        'A component is called as a plain function instead of being rendered as an element, so its hooks are counted in the caller\'s hook list. Showing or hiding the called function then changes the caller\'s hook count, and React stops the render. The demo in this entry shows the second cause; the steps here still apply when a called function is the suspect.',
      howToConfirm: [
        {
          tool: 'Console and React DevTools',
          steps: [
            'Reproduce the error and read the line "The above error occurred in the <...> component" (without a boundary, "An error occurred in ..."). When a component is called as a plain function, that name is its caller, not the function that holds the hook.',
            'The error box names the hook change: "Rendered more hooks than during the previous render." The count changed because the called function\'s useState ran in the caller\'s render.',
            'Open React DevTools > Components: there is no component for the called function. The render fails before the Hooks panel can show the extra hook; the Console warning lists the caller\'s hooks in the previous and the next render.',
          ],
        },
        {
          tool: 'Sources breakpoint (lesson b07, "component called as a function")',
          steps: [
            'Set a breakpoint on the line that writes Counter({ label: \'Cups\' }) and click "Show counter".',
            'Step into the call: inside Counter, the Call Stack shows it was called directly by the parent\'s function, so its useState runs as part of the parent\'s render.',
          ],
        },
      ],
      fix: 'Render the component as an element, <Counter label="Cups" />, instead of calling Counter(...). React then creates a separate instance with its own stable hook list; lesson b07\'s Good variant shows the same component used twice that way.',
    },
    {
      cause:
        'A hook is called behind a condition, in a loop whose length changes, or after an early return, so some renders call fewer or more hooks than others.',
      howToConfirm: [
        {
          tool: "Console and this entry's demo",
          steps: [
            'Select "Bad: a hook inside a condition" and click "Hide draft box".',
            'The table in the demo says slot 2 was "draft", now "scroll"; the error box and the Console then name the hook change: "Rendered fewer hooks than expected."',
            'The Console line "The above error occurred in the <...> component" names the component whose hook count changed; search that component, and the custom hooks it calls, for a hook inside an if, a loop or after a return.',
          ],
        },
        {
          tool: 'React DevTools > Components',
                    steps: [
            'Select the component and note its Hooks panel before you trigger the change. After the crash an error fallback (or a blank screen) has replaced it, so there is no second list to read.',
            'Compare the list with the source: find the hook call that the change would skip or add. Move it above the condition, or split the conditional part into its own component.',
          ],
        },
      ],
      fix: 'Call every hook unconditionally at the top of the component, in the same order on every render. If only part of the UI needs a hook, move that part into a child component that mounts and unmounts as a whole.',
    },
  ],
  demo: { good: goodUseOnlineStatusVariant, bad: hookInConditionVariant },
  concepts: ['snapshot'],
  lessons: ['b07', 'i08', 'i12'],
  learnMore: `I am learning React (beginner to intermediate level). Explain the error "Rendered fewer or more hooks than expected". I understand components, props, state, custom hooks and that a component is a function.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
