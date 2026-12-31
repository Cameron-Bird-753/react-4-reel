// Field Guide entry: the server text and the client text disagree (lesson r10,
// docs/architecture/lesson-spec.md section 11 and lessons-m11-spec.md section
// r10). The entry is content only: the r10 lesson demos show the map and the
// simulated mismatch, and this entry collects the causes and the fixes.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'hydration-mismatch',
  symptom:
    'The Console warns that the server-rendered text did not match the client, or text on the page changes a moment after it appears',
  plainSymptom: 'Text flickers or a warning about server and client text',
  category: 'rendering',
  causes: [
    {
      cause:
        'The component renders a value that changes between the server and the client: the current time (new Date(), Date.now()), a random number, or a number formatted for the user’s locale or time zone.',
      howToConfirm: [
        {
          tool: 'The hydration warning in the Console',
          steps: [
            'Open the server-rendered page with the development build and read the hydration message: the diff at its end marks the client text with + and the server text with -.',
            'Search the component shown around that diff for a clock read (new Date(), Date.now()), Math.random() or a locale or time-zone format.',
            'Reload at a different moment or in a different time zone: if the server and client texts move apart again, the rendered value depends on when or where it runs.',
          ],
        },
        {
          tool: 'Sources: a breakpoint in the component render',
          steps: [
            'Set a breakpoint on the line that calculates the value, then reload the page with DevTools open: it pauses on the browser render, not on the server one.',
            'Compare the value in the Scope pane on the first client render with the text in the server HTML (Network tab, the page response); a different clock reading or locale is the cause.',
          ],
        },
      ],
      fix: 'Render a value that is the same on the server and in the browser: pass the time in as a prop, send a stable timestamp with the HTML and format it after hydration, or set the value in an effect so the first client render still matches the server. Suppressing the warning hides the message, not the mismatch.',
    },
    {
      cause:
        'The component branches on browser-only state while it renders: typeof window !== “undefined”, window.matchMedia, localStorage, navigator or another value that exists only in the browser.',
      howToConfirm: [
        {
          tool: 'The hydration warning in the Console',
          steps: [
            'Read the hydration message: the tree around the + and - lines names the component that produced the mismatched text.',
            'Search that component for window, localStorage, navigator or document in the render path; a check that returns a different branch in the browser is the cause.',
          ],
        },
        {
          tool: 'Network tab: the server HTML',
          steps: [
            'Open the page with JavaScript disabled, or read the HTML response in the Network tab, and note the text the server sent.',
            'Compare it with the first client render: if the server text is the other branch of a browser-only check, that check is running too early.',
          ],
        },
      ],
      fix: 'Move the browser-only check into an effect after hydration and start from the server value, or decide the branch on the server and pass it in. A CSS media query can replace a layout branch without reading window during render.',
    },
    {
      cause:
        'The server and client render different data: data fetched only in the browser before hydration, changing external data with no snapshot in the HTML, invalid HTML nesting that the browser repairs, or a browser extension that edits the page.',
      howToConfirm: [
        {
          tool: 'Network tab and the warning text',
          steps: [
            'Compare the HTML response in the Network tab with the client text in the warning: if the response was built with different data, the first render is working from a different snapshot.',
            'Check whether the component loads its data in an effect after mount; the first render then shows the server value or a placeholder instead of the loaded data.',
          ],
        },
        {
          tool: 'Elements panel: the repaired DOM',
          steps: [
            'Inspect the server HTML and the DOM after hydration: a block element inside a paragraph, or a link nested in a link, is moved by the browser and no longer matches what React rendered.',
            'Reload with browser extensions disabled; a warning that disappears points at an extension changing the DOM before React hydrates.',
          ],
        },
      ],
      fix: 'Send the data the first render needs with the HTML (a snapshot), fetch it on the server, and fix invalid nesting so the browser does not repair it. Reload with extensions disabled before changing code that the extension, not React, changed.',
    },
  ],
  concepts: ['pure-render', 'effects-sync'],
  lessons: ['r10'],
  learnMore: `I am learning React (reading level). Explain hydration mismatch: why the server-rendered HTML and the browser's first render can disagree, and how to find and fix the cause. I understand function components, props, state, effects, JSX and that a page can be rendered to HTML.
1. Explain it in plain language first, then technically.
2. Show a correct component and 2 common causes of a mismatch, and what the user sees in each.
3. Show how I would find the cause with the Console warning, the Network tab and React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short component to review with a hidden mismatch, and wait for my answer.`,
};

export default entry;
