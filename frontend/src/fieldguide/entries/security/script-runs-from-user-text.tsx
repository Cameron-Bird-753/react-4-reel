// Field Guide entry: script runs from user text (lesson r04,
// docs/architecture/lesson-spec.md section 11 and the seed line "Script runs
// from user text"). The demo reuses the r04 Good safe message and its inner-html
// Bad variant; the second cause is the javascript: URL variant, which has no
// demo of its own here.
import {
  goodSafeMessageVariant,
  innerHtmlVariant,
} from '../../../lessons/reading/r04-security-basics/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'script-runs-from-user-text',
  symptom:
    'A message or other user text runs as code: an element appears where text should be, an onerror or onclick handler fires, or a link runs javascript: instead of opening a page.',
  plainSymptom: 'Script runs from user text',
  category: 'security',
  causes: [
    {
      cause:
        'The text is put into the DOM as HTML with dangerouslySetInnerHTML, so the browser parses the message as tags and attributes. An event handler in the message runs when its element loads, changes or is clicked.',
      howToConfirm: [
        {
          tool: "DOM panel and the demo's status line (this entry's demo)",
          steps: [
            'Select "Bad: inner HTML" and read the status line: it says an element with an onerror handler was inserted.',
            'Open the DOM panel and find the img element that the message text became; in a real browser the onerror handler would run when the image failed to load.',
            'Switch to the Good variant and read the same message: the markup is text in a span, and the DOM has no img element.',
          ],
        },
        {
          tool: 'DevTools > Elements',
          steps: [
            'Inspect the element that rendered the message: if the message text became child elements, the string was parsed as HTML.',
            'Read the attributes on those elements: an onerror, onclick or similar handler that came from the data is the script entry point.',
          ],
        },
      ],
      fix: 'Render the message as a React text child ({message.text}); React escapes it, so the markup stays visible text. If HTML really must be rendered, sanitise it first with a trusted sanitizer and pass the sanitised result to dangerouslySetInnerHTML.',
    },
    {
      cause:
        'A URL from data goes straight into href without a scheme check. A javascript: address is not a destination: following the link runs its text as code in the page.',
      howToConfirm: [
        {
          tool: "The rendered href line (lesson r04)",
          steps: [
            'Open lesson r04, select "Bad: javascript: URL" and read the line under the link: it shows the href the DOM received.',
            'React 19 replaced the javascript: address with a throwing javascript: URL, so the rendered value contains "React has blocked a javascript: URL"; the original data URL was still the input.',
            'Read the component: the href is the data value, with no check that it starts with https:.',
          ],
        },
        {
          tool: 'DevTools > Elements',
          steps: [
            'Inspect the link and read its href attribute; a javascript: value shows the code the browser would run.',
            'Click the link only in a throwaway demo: a browser without the React guard would run the code in the page context.',
          ],
        },
      ],
      fix: 'Check the scheme where the link is built and allow only https: (or the schemes the app really uses); render plain text when the address does not match. Keep a bare href={dataUrl} out of the code.',
    },
  ],
  demo: { good: goodSafeMessageVariant, bad: innerHtmlVariant },
  concepts: ['data-flow'],
  lessons: ['r04', 'r12'],
  scene: 'text-or-markup',
  learnMore: `I am learning React (reading level). Explain why user text can run as code in a React page: dangerouslySetInnerHTML, XSS and javascript: URLs. I understand function components, props and rendering text or HTML.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
