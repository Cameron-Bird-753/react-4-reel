// Field Guide entry: ReactDOM.render is not a function (lesson a11,
// docs/architecture/lesson-spec.md section 11 and the seed line
// "`ReactDOM.render` is not a function"). React 19 removes the legacy root API,
// so an app that still calls ReactDOM.render (or hydrate, or
// unmountComponentAtNode, or findDOMNode) fails where that call runs. The fix
// is the root API from react-dom/client and a DOM ref.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'render-is-not-a-function',
  symptom:
    'After upgrading to React 19 the app does not mount and the Console shows TypeError: render is not a function (or hydrate is not a function, or unmountComponentAtNode / findDOMNode is undefined), thrown from a legacy react-dom call near the entry file.',
  plainSymptom: 'ReactDOM.render is not a function',
  category: 'react-19',
  causes: [
    {
      cause:
        'The app still starts with the legacy root API. React 18 deprecated ReactDOM.render and ReactDOM.hydrate with a warning; React 19 removes both, so the call fails before the first component renders. The replacement is createRoot or hydrateRoot from react-dom/client.',
      howToConfirm: [
        {
          tool: 'Console and the stack trace',
          steps: [
            'Read the Console error: "render is not a function" (or an import error for hydrate) points at the legacy call, and the stack trace names the entry file that made it.',
            'Search the entry file for ReactDOM.render, ReactDOM.hydrate or render from react-dom: each match is a call the upgrade removed.',
            'Compare with the upgrade guide: ReactDOM.render becomes createRoot from react-dom/client, and ReactDOM.hydrate becomes hydrateRoot.',
          ],
        },
        {
          tool: 'react.dev upgrade guide',
          steps: [
            'Read "Removed: ReactDOM.render" (https://react.dev/blog/2024/04/25/react-19-upgrade-guide#removed-reactdom-render) and the matching hydrate and unmountComponentAtNode sections.',
            'Run the replace-reactdom-render codemod if the project allows it, then read the diff to check the root is created once and reused.',
          ],
        },
      ],
      fix: 'Create the root once with createRoot(container) from react-dom/client and call root.render(<App />). Use hydrateRoot for server-rendered markup. Keep the root value so root.unmount() can replace unmountComponentAtNode.',
    },
    {
      cause:
        'Other legacy react-dom calls are removed too: unmountComponentAtNode and ReactDOM.findDOMNode. Code that still calls them fails with "is not a function" or "is not defined" when the path runs, even if the app mounted correctly at first. findDOMNode was a DOM escape hatch; a DOM ref replaces it.',
      howToConfirm: [
        {
          tool: 'a project search',
          steps: [
            'Search for unmountComponentAtNode and findDOMNode: the first is replaced by root.unmount(), the second by a ref on the element.',
            'Open each match and check whether the path runs on mount, on unmount or in a test; a removed API that runs only on teardown looks like a later, unrelated failure.',
          ],
        },
        {
          tool: 'Console',
          steps: [
            'Trigger the path that calls the removed function (close the widget, unmount the test tree) and read the Console error and stack.',
            'Replace the call with the root method or a ref, then run the same path again.',
          ],
        },
      ],
      fix: 'Call root.unmount() on the root returned by createRoot instead of unmountComponentAtNode, and pass a DOM ref to the element instead of calling findDOMNode. A ref is the supported way to read or focus the element React rendered.',
    },
  ],
  concepts: ['ownership'],
  lessons: ['a11'],
  versions: {
    same: 'createRoot and hydrateRoot work the same way in React 18 and React 19: create the root once, then render into it. A DOM ref is the supported replacement for findDOMNode in both versions.',
    changed: {
      r18: 'ReactDOM.render and ReactDOM.hydrate still mounted an app but printed a deprecation warning; unmountComponentAtNode and findDOMNode worked with warnings.',
      r19: 'ReactDOM.render and ReactDOM.hydrate are removed; unmountComponentAtNode is replaced by root.unmount(); ReactDOM.findDOMNode is removed and replaced by a DOM ref. The call fails where it runs instead of warning.',
      note: 'Nothing runs the removed call for you: the error appears at the point of use, which may be a teardown path or a test rather than the entry file.',
    },
    newIn19: true,
    source: 'https://react.dev/blog/2024/04/25/react-19-upgrade-guide#removed-reactdom-render',
  },
  learnMore: `I am learning React (advanced level). Explain the removal of ReactDOM.render and the other legacy react-dom APIs in React 19, and how to migrate to createRoot. I understand the app entry point, components, refs and mounting.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an entry file that still calls ReactDOM.render, and a teardown path that calls unmountComponentAtNode or findDOMNode), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
