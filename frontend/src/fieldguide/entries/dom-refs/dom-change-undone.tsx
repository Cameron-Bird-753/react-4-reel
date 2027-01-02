// Field Guide entry: a DOM change made by hand gets undone by React (lesson
// b11, docs/architecture/lesson-spec.md section 11 and the seed line "Your DOM
// change gets undone"). The demo reuses the lesson's Good state-driven panel and
// its Bad variant that writes the label text and colour by hand, so the learner
// sees React write its own text over "Done!" while the unrendered colour stays.
import {
  goodPanelVariant,
  reactOverwritesVariant,
} from '../../../lessons/beginner/b11-touching-the-dom/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'dom-change-undone',
  symptom:
    'A change written into the page by hand with textContent, innerHTML, style or classList disappears on the next render, while a part React never rendered can survive.',
  plainSymptom: 'Your DOM change gets undone',
  category: 'dom-refs',
  causes: [
    {
      cause:
        'The component writes content or an attribute that React also renders for that node. React keeps the element tree from its previous render, not a picture of the current DOM, so the next render that changes that output writes its own value over the hand-written one. The hand-written change is invisible to React.',
      howToConfirm: [
        {
          tool: "this entry's demo: the DOM panel and the Elements panel",
          steps: [
            'Select "Bad: React overwrites your change", click "Make red": the label says "Done!" and is red.',
            'Click "Click counter": the text returns to "Clicked 1 times" while the red colour stays, because React rendered the text but never the style.',
            'Switch to the Good variant and open the panel: the className and the label both come from state, so a render keeps them in step.',
          ],
        },
        {
          tool: 'Timeline and the DOM panel',
          steps: [
            'In the Bad variant, click "Make red" and look for a render line: there is none, the change did not come from React.',
            'Then click the counter: a render and a commit appear, and the DOM panel logs the label changing again in that commit.',
            'If the second change comes from a commit, React overwrote the hand-written value on purpose; its previous output and the new output differ.',
          ],
        },
      ],
      fix: 'Render everything the page shows from props and state, and let React write that node. Use a ref only for work React does not calculate, such as focus, scroll and measurement.',
    },
    {
      cause:
        'A library, a browser extension or a translation tool edits the DOM React owns. The component code is correct, but something outside React replaces or moves a node, so React\'s record no longer matches the page and a later render or removal fails.',
      howToConfirm: [
        {
          tool: 'Console and the extension list',
          steps: [
            'Reproduce the problem with all browser extensions disabled, then with them on: if the error or the lost change needs an extension, the extension is editing the page.',
            'If the Console shows a removeChild or insertBefore error, do not expect it to say who edited the page: the error\'s own stack is React and browser code, and a file of yours listed under it only shows where the element was created.',
            'Search your code for innerHTML, insertAdjacentHTML and direct node writes; a widget that renders inside a React-owned element is the usual culprit.',
          ],
        },
        {
          tool: 'Elements panel and the DOM panel',
          steps: [
            'Keep the Elements panel open on the node and repeat the action: a change that flashes with no React render line means an external writer.',
            'In the DOM panel, a node that disappears without a React commit or unmount line was removed by the outside code.',
          ],
        },
      ],
      fix: 'Isolate the external writer in a container React does not render into: render an empty element with a ref and let the library own its children from an effect, with the cleanup removing what it started. For an extension or translation tool, fix the code path it triggers or report it; do not work around it with more direct DOM writes.',
    },
  ],
  demo: { good: goodPanelVariant, bad: reactOverwritesVariant },
  concepts: ['ownership'],
  lessons: ['b11', 'a10'],
  scene: 'behind-reacts-back',
  learnMore: `I am learning React (beginner level). Explain why a DOM change made by hand disappears on the next render and how to work with React instead. I understand components, props, state and the render/commit split.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (writing text or classes by hand, and a widget that owns a React-rendered node), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
