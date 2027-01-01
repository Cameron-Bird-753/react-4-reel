// Field Guide entry: a third-party widget breaks on re-render (lesson i04,
// docs/architecture/lesson-spec.md section 11 and the seed line "Third-party
// widget breaks on re-render -> not isolated in an effect + ref"). No demo:
// the entry is about a library's DOM, so the evidence is the DOM panel and a
// double initialisation in the Console.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'widget-breaks-on-rerender',
  symptom:
    'A non-React widget (a chart, a map, an editor) disappears, resets or stops working after the component re-renders: React replaces the node the widget was mounted into, or the widget is initialised again on every render.',
  plainSymptom: 'Third-party widget breaks on re-render',
  category: 'dom-refs',
  causes: [
    {
      cause:
        'The widget is created during render. Render runs on every state or prop change, so the constructor runs again before the commit, on a node React has not produced yet; each render can leave a second instance or throw.',
      howToConfirm: [
        {
          tool: 'Console and the component source',
          steps: [
            'Put a log next to the widget construction and change one unrelated piece of state: the log appears again for one change.',
            'Search the render body above the return statement for the constructor call; a construction that is not inside an effect runs on every render.',
          ],
        },
        {
          tool: 'Elements panel',
          steps: [
            'Watch the widget container while typing in an unrelated field: children are cleared and recreated.',
            'Count the widget instances; more than one per container means the old one was never destroyed.',
          ],
        },
      ],
      fix: 'Create the widget after the commit, in an effect, store the instance in a ref, and destroy it in the effect cleanup. Keep the render body pure: it designs the container, the effect fills it.',
    },
    {
      cause:
        'The widget mounts into a node React also renders, and a later render replaces or clears that node (children changed, a new key, innerHTML), or the effect has no cleanup, so StrictMode double-mounts the widget in development and the first instance is never destroyed.',
      howToConfirm: [
        {
          tool: 'Elements panel and StrictMode',
          steps: [
            'Watch the widget\'s node while a state change happens: if the node or its children are removed and added again, React is replacing it.',
            'Run the component inside StrictMode in development: React runs a mount effect, its cleanup and the effect again, so without a cleanup the widget is created twice.',
          ],
        },
        {
          tool: 'the effect source and Console',
          steps: [
            'Find the effect that initialises the widget and check that it returns a cleanup that destroys the instance.',
            'Log the instance id on create and destroy: a mount with two creates and no destroy is a leak.',
          ],
        },
      ],
      fix: 'Give the widget its own empty container that React never fills (no React children inside), mount into it from an effect, and remove the instance in the cleanup. Do not edit React-owned nodes directly, and do not leave an initialisation effect without cleanup.',
    },
  ],
  concepts: ['ownership'],
  lessons: ['i04'],
  learnMore: `I am learning React (intermediate level). Explain how to keep a third-party DOM widget working across React renders. I understand useRef, effects, cleanup, render versus commit and StrictMode's development double mount.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (widget created during render, and an effect without cleanup), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
