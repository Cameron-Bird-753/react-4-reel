// Field Guide entry: the focus outline is gone (lesson b14,
// docs/architecture/lesson-spec.md section 11 and the seed line "Focus outline
// gone"). No demo: the broken rule is easiest to see on any focused control
// with the Computed styles open.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'focus-outline-gone',
  symptom:
    'The focus outline is gone: a keyboard user tabs through the page and cannot see which control has focus, because outline: none removed the ring without a replacement.',
  plainSymptom: 'Focus outline gone',
  category: 'a11y',
  causes: [
    {
      cause:
        'A CSS rule sets outline: none (or outline: 0) on links, buttons or inputs and does not provide another visible focus style. Focus still moves and the control still works, but the only visible sign of where the user is has been removed. Keyboard and switch users lose their place, especially on pages with many controls.',
      howToConfirm: [
        {
          tool: 'the Tab key and the Elements panel',
          steps: [
            'Press Tab through the page and watch the focused control: with no visible ring, you cannot tell where focus is.',
            'Select the focused element in the Elements panel, open the Styles pane and find outline: none.',
            'In the Computed pane, confirm the focus indicator is missing; compare with a control that still shows its ring.',
          ],
        },
        {
          tool: 'a screen reader and the Accessibility pane',
          steps: [
            'Listen for the focused element announcement, then check on screen: the state is fine, the visual indicator is what is missing.',
            'Use the Accessibility pane to confirm the control is focusable, so the fix is the indicator and not the focus itself.',
          ],
        },
      ],
      fix: 'Remove outline: none, or replace it with a visible :focus-visible style such as a 3px outline with an offset. Keep the indicator on every focusable control and check it on both light and dark backgrounds.',
    },
  ],
  concepts: ['semantic-dom'],
  lessons: ['b14'],
  learnMore: `I am learning React (beginner level). Explain why the focus outline is gone and why that matters. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (outline: none with no replacement, and a focus style removed by a reset), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
