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
            'Read the Console: the removeChild or insertBefore error itself shows only React and browser frames. Chrome may list your component files under it; they show where the element was created, not who edited it. If your source never writes to that node, suspect the extension.',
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
    {
      cause:
        'The browser\'s built-in translator, or a translation extension, replaces the page\'s text nodes with its own markup, usually wrapping each translated run in a <font> element. React still holds the original text node, so an update that writes to or removes it touches a node that is no longer in the tree: the Console shows the removeChild or insertBefore error again, or the text mixes languages and loses parts. The failure can appear only for visitors whose browser language differs from the page, so it is easy to miss during development.',
      howToConfirm: [
        {
          tool: 'the browser\'s translate control and a clean profile',
          steps: [
            'Look at the translate icon or banner in the address bar; turn translation off, reload and repeat the action: if the error and the garbled text disappear, the translator caused them.',
            'Repeat with the browser language set to the page\'s language, so automatic translation does not start, and with a profile whose translation extension is off.',
            'Check that the failure follows the visitor\'s browser setting, not the app\'s data or the component source.',
          ],
        },
        {
          tool: 'Elements panel and the DOM panel (this lab)',
          steps: [
            'Inspect the broken text: <font> wrappers or other elements the app never renders around text are the translator\'s markup.',
            'Compare the DOM before and after translating: the text node React rendered has been replaced, so the next update cannot find it.',
            'Watch a text update in the DOM panel; a node removed with no matching React commit came from the translator.',
          ],
        },
        {
          tool: 'the page source',
          steps: [
            'Check whether the app root or the affected subtree sets translate="no" and whether the page declares its language, so the browser does not auto-translate by mistake.',
            'Search for innerHTML or direct text writes that the translator can wrap; text React renders is easier to replace whole.',
          ],
        },
      ],
      fix: 'Keep React-owned text away from the translator: put translate="no" on the app root, or on the subtree whose text must stay exact, and declare the page language so auto-translate is not triggered by a wrong guess. Do not repair translated nodes by hand; keep the text rendered from props and state so React can rebuild the element. If a translator bug removes React\'s nodes, report it.',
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
