// Field Guide entry: a React commit crashes when it removes a node that is
// already gone (lesson b11, docs/architecture/lesson-spec.md section 11 and the
// seed line "NotFoundError: removeChild crash"). The lesson's Bad remove-node
// demo shows the same failure on screen through its error boundary; the seed
// lists this entry without a demo, so it links the lesson instead.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'removechild-crash',
  symptom:
    'Hiding, deleting or re-rendering a component throws "NotFoundError: Failed to execute \'removeChild\' on \'Node\'" even though the component\'s own code never calls removeChild.',
  plainSymptom: 'NotFoundError: removeChild crash',
  category: 'dom-refs',
  causes: [
    {
      cause:
        'Code removed a node React rendered (with .remove(), replaceChildren or innerHTML), but React still believes the node is there. When a later state change asks React to remove that node, the commit calls removeChild on a parent that no longer has the child and throws.',
      howToConfirm: [
        {
          tool: 'Console error text',
          steps: [
            'Trigger the action and read the Console: the NotFoundError names removeChild, and the next line ("The above error occurred in the <div> component", or "An error occurred in ..." without a boundary) names what React was removing, not who removed it first. An error boundary receives the components around it as info.componentStack.',
            'Open lesson b11 and run the Bad "remove a React-owned node" variant: "Remove banner" deletes the node, then "Hide banner" produces the same failure.',
            'Search your handlers for .remove(), replaceChildren, innerHTML and insertAdjacentHTML on nodes React renders.',
          ],
        },
        {
          tool: 'DOM panel and a breakpoint',
          steps: [
            'In the DOM panel, watch the node disappear without a React commit or unmount line: that removal did not come from React.',
            'Set a breakpoint in Sources on the line that removes nodes, or use "Break on > subtree modifications" in the Elements panel, and repeat the action to catch the writer.',
            'Then trigger the state change and read the Timeline: the commit that follows is the one that throws.',
          ],
        },
      ],
      fix: 'Let React remove the nodes it rendered: keep a state value such as showBanner and render the banner conditionally, so React owns both the insert and the removal. Never call .remove() on a React-rendered node.',
    },
    {
      cause:
        'A third-party widget, browser extension or translation tool moves or removes React-owned nodes. The component code is correct, but the page no longer matches the tree React recorded, so a later commit fails.',
      howToConfirm: [
        {
          tool: 'Console and the extension list',
          steps: [
            'Reproduce with all extensions disabled; if the crash disappears, an external tool edited the page.',
            'Read the element or component the Console names: React was removing it, but no line of your code removed that node first.',
            'Check the library\'s mounting point: a widget that renders over a React-owned element can move its children.',
          ],
        },
        {
          tool: 'Elements panel',
          steps: [
            'Watch the parent of the failing node while the widget starts: a child that disappears or moves outside its React parent means the widget owns it now.',
            'Compare the Elements tree with the React DevTools tree: a node present in one and missing in the other was edited outside React.',
          ],
        },
      ],
      fix: 'Give the widget its own container that React does not render into (an empty element with a ref), let the widget own its children from an effect, and clean up on unmount. For an extension or translation tool, try the page with it disabled before changing the component.',
    },
  ],
  concepts: ['ownership'],
  lessons: ['b11'],
  learnMore: `I am learning React (beginner level). Explain why hiding a component can crash a React commit with NotFoundError: removeChild, and how to fix it. I understand components, state, props and the render/commit split.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (removing a React-rendered node by hand, and a third-party widget that moves nodes), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
