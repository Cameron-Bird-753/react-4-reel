// Field Guide entry: an input without a label (lesson b14,
// docs/architecture/lesson-spec.md section 11 and the seed line "Input without
// label"). No demo: none of the lesson's Bad variants uses a placeholder as
// its only label, so the Accessibility pane is the way to confirm it.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'input-without-label',
  symptom:
    'An input has no label: it looks fine because a placeholder shows inside it, but the field has no real label, and the placeholder disappears as soon as the user types.',
  plainSymptom: 'Input without label',
  category: 'a11y',
  causes: [
    {
      cause:
        'The field relies on its placeholder as the only label. A placeholder is a hint that disappears on the first keystroke; browsers use it as the accessible name only as a last resort, support is not the same everywhere, and a sighted user loses the question once the answer starts. A visual label must exist and be associated with the input.',
      howToConfirm: [
        {
          tool: 'DevTools Accessibility pane',
          steps: [
            'Select the input in the Elements panel and open the Accessibility pane.',
            'Read the name and its source: Chrome shows the placeholder text as the name, taken "from placeholder", which means there is no label.',
            'Type into the field and watch the placeholder disappear: nothing on screen says any more what the field is for.',
          ],
        },
        {
          tool: 'a screen reader on the page',
          steps: [
            'Tab to the input and listen: it may read the placeholder or only "text box". Either way, type something and check that a visible label still names the field.',
            'Use the screen reader form list and check each field has a name next to it.',
          ],
        },
      ],
      fix: 'Give the field a real <label> (wrapping the input or with htmlFor and an id) that says what to enter, keep the placeholder only as an example, and confirm the Accessibility pane shows the same name. Use aria-label only when a visible label is genuinely impossible.',
    },
  ],
  concepts: ['semantic-dom'],
  lessons: ['b14', 'a12'],
  learnMore: `I am learning React (beginner level). Explain why a placeholder is not a label. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a placeholder used as the only label, and a label that is not associated with the input), and what goes wrong in each (what the user would see or hear, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
