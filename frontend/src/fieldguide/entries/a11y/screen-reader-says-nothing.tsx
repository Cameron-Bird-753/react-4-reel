// Field Guide entry: a screen reader says nothing useful (lesson b14,
// docs/architecture/lesson-spec.md section 11 and the seed line "Screen reader
// reads 'clickable' or nothing"). No demo: the lesson's Bad variants already
// show the missing role and the missing name is best inspected in the
// Accessibility pane.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'screen-reader-says-nothing',
  symptom:
    'A screen reader says nothing useful about a control: it reads only a generic "clickable" or the raw text, or an icon-only button is announced as "button" with no name.',
  plainSymptom: 'Screen reader reads a control as nothing',
  category: 'a11y',
  causes: [
    {
      cause:
        'The element has no semantic role, or it has a role but no accessible name. A div with onClick is exposed as generic, so assistive technology cannot announce it as a button or tell the user how to operate it. An icon-only button whose image has an empty alt, and no text or aria-label, has the button role but no name, so the user hears only "button".',
      howToConfirm: [
        {
          tool: 'DevTools Accessibility pane',
          steps: [
            'Select the control in the Elements panel and open the Accessibility pane.',
            'Read the role and the name: a generic role or an empty name is the bug.',
            'Compare with a real button that has visible text: role button and a name made from that text.',
          ],
        },
        {
          tool: 'a screen reader on the page',
          steps: [
            'Tab through the page with the screen reader on and listen to each control: "button, Add to cart" is usable; "clickable" or "button" alone is not.',
            'Open the screen reader list of buttons and links: the control is missing from the list when it has no role, or has no label in the list when its name is empty.',
          ],
        },
      ],
      fix: 'Use the element with the right role (a real <button> or an <a href>), put the visible text inside it, and when the control is icon-only give it an accessible name with text or aria-label. Check the Accessibility pane shows both the role and the name.',
    },
  ],
  concepts: ['semantic-dom'],
  lessons: ['b14', 'a12'],
  learnMore: `I am learning React (beginner level). Explain why a screen reader says nothing useful about a button. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a div with onClick, and an icon-only button with no accessible name), and what goes wrong in each (what the user would hear, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
