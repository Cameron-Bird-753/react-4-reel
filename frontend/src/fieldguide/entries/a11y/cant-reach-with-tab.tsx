// Field Guide entry: a button cannot be reached with Tab (lesson b14,
// docs/architecture/lesson-spec.md section 11 and the seed line "Can't reach a
// button with Tab / Enter does nothing"). The demo reuses the lesson's Good shop
// and its Bad div with onClick, so the learner sees the mouse work while the
// keyboard skips the control.
import {
  divOnClickVariant,
  goodAddToCartVariant,
} from '../../../lessons/beginner/b14-semantic-html/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'cant-reach-with-tab',
  symptom:
    'A button cannot be reached with Tab: focus jumps over it to the next control, Enter and Space do nothing, and only a mouse click works.',
  plainSymptom: "Can't reach a button with Tab",
  category: 'a11y',
  causes: [
    {
      cause:
        'The control is a div or a span with an onClick handler. Those elements have the generic role, no tab stop and no key handling, so only a pointer can operate them. Adding tabIndex and an onKeyDown for Enter is only a half fix: the role is still generic and Space still does nothing. A real button gets the role, the Tab stop and Enter/Space activation from the browser.',
      howToConfirm: [
        {
          tool: "this entry's demo and the Tab key",
          steps: [
            'Select the Bad "div with onClick" variant and press Tab from the "Details" link: focus lands on "View cart" and skips "Add to cart".',
            'Click the div with the mouse: the cart count goes up, so the click handler works and the keyboard is the missing part.',
            'Select the Good variant and Tab again: the real button takes focus and Enter and Space both add an item.',
          ],
        },
        {
          tool: 'DevTools Accessibility pane and Elements panel',
          steps: [
            'Select the div in the Elements panel and open the Accessibility pane: the role is generic and the element is not focusable.',
            'Select the Good button and compare: role button, a name, and it is focusable.',
            'Check the source for tabIndex and onKeyDown; if they are there, check which keys they handle and whether the role is a button.',
          ],
        },
      ],
      fix: 'Replace the div with a real <button type="button"> for an action, or an <a> with href when the control navigates. Keep the text inside the element so it has an accessible name, keep the focus outline visible, and check the control with Tab, Enter and Space, not only with the mouse.',
    },
  ],
  demo: { good: goodAddToCartVariant, bad: divOnClickVariant },
  concepts: ['semantic-dom'],
  lessons: ['b14', 'r05', 'r12'],
  scene: 'button-or-div',
  learnMore: `I am learning React (beginner level). Explain why a button cannot be reached with Tab. I understand components, props, state, event handlers and JSX.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a div with onClick, and a div with tabIndex and an Enter handler only), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
