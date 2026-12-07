// Field Guide entry: a browser extension (or the browser's translator) edits a
// page React owns, so the next render fails or the outside change disappears
// (lesson b11, docs/architecture/lesson-spec.md section 11 and the seed line
// "Browser extension / translation breaks the page -> external DOM edits (b11
// note)"). No demo: the lesson's variants show hand-written DOM edits, while
// the trigger here comes from outside the app, so the evidence is a clean
// browser profile and the Elements panel.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'browser-extension-breaks-page',
  symptom:
    'A page works in a clean browser profile but breaks with an extension or the built-in translator on: a link or button disappears, a widget stops responding, text turns into odd markup, or the Console throws "NotFoundError: Failed to execute \'removeChild\' on \'Node\'" when a component updates.',
  plainSymptom: 'Browser extension or translator breaks the page',
  category: 'dom-refs',
  causes: [
    {
      cause:
        'A browser extension edits a node React owns. A password manager, an ad blocker, a grammar checker or a reading tool inserts a button or a badge into the app\'s markup, removes a node it takes for an ad, or moves text into its own wrapper. React kept the element tree from its previous render, so its record of that node\'s children no longer matches the page. The next commit that adds, moves or removes a child of that element throws removeChild or insertBefore, or React rebuilds the element and the extension\'s markup disappears.',
      howToConfirm: [
        {
          tool: 'a clean browser profile and the extension list',
          steps: [
            'Reproduce the problem in your normal profile, then in a private window or a profile with every extension disabled: if the page works there, an extension is editing it.',
            'Turn the extensions back on one at a time and repeat the action; the one whose return brings the failure back is the writer.',
            'Check that the failure follows the extension, not the app: a different browser or a fresh profile shows the same page working.',
          ],
        },
        {
          tool: 'Elements panel and the Timeline/DOM panel (this lab)',
          steps: [
            'Inspect the broken element: a node the app never renders, such as an extra button, a badge or a <style> tag, is the extension\'s insert.',
            'Watch the element while the component updates: a node that disappears with no render line in the Timeline (no matching commit in the DOM panel) was removed by someone outside React.',
            'Read the Console stack: a removeChild or insertBefore error whose frames point at a React-owned parent but have no matching line in your component source is the external edit.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Search the app for innerHTML, insertAdjacentHTML and direct node writes; the app itself must not add to React-owned nodes.',
            'Check that each third-party widget renders into its own empty container that React never fills, so an extension or a library cannot collide with React\'s children.',
          ],
        },
      ],
      fix: 'Reproduce with a clean profile before changing code, then remove the collision: give third-party UI its own empty container that React never fills, keep React-owned elements rendered only from props and state, and let the library own its own children from an effect with a cleanup. For an extension that rewrites your markup, report it and tell the user to disable or allow-list the site; do not patch around it with more direct DOM writes.',
    },
  ],
  concepts: ['ownership'],
  lessons: ['b11'],
  learnMore: `I am learning React (intermediate level). Explain why a browser extension or a page translator breaks a React page that is otherwise correct. I understand components, props, state, the render/commit split, refs and effects.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a component whose DOM is edited from outside, and a widget that does not own its container), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
