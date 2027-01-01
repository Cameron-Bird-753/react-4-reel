// Field Guide entry for the Optimisation track
// (docs/architecture/visuals-spec.md section 3, lesson-spec.md section 11).
import { goodVariant, noMemoChildVariant } from '../../../lessons/optimisation/o02-callback-nothing/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'usecallback-no-effect',
  symptom:
    'A handler is wrapped in useCallback, but the child that gets it renders as often as before.',
  plainSymptom: 'useCallback changes nothing',
  category: 'performance',
  causes: [
    {
      cause:
        'The child is a plain component. It renders with its parent, and nobody compares the function.',
      howToConfirm: [
        {
          tool: 'the component source',
          steps: [
            'Find the definition of the child. Is it wrapped in memo?',
          ],
        },
        {
          tool: 'the render counts (lesson o02)',
          steps: [
            'Open the variant "nobody compares" and type three letters: the toolbar count goes up by three.',
          ],
        },
      ],
      fix: 'Wrap the child in memo if it is slow. If it is cheap, remove useCallback.',
    },
    {
      cause:
        'A dependency of useCallback changes on each render, so each render gives a new function.',
      howToConfirm: [
        {
          tool: 'the dependency list',
          steps: [
            'Ask for each value: does it change on every key, or is it an object made in the component?',
          ],
        },
        {
          tool: 'React DevTools Profiler',
          steps: [
            'Turn on "Record why each component rendered" and record one key: it names the function prop.',
          ],
        },
      ],
      fix: 'Use the updater form of the setter, pass the value as an argument, or move the state to where it is used.',
    },
  ],
  demo: { good: goodVariant, bad: noMemoChildVariant },
  concepts: ['identity'],
  lessons: ['o02', 'a02'],
  scene: 'callback-nothing',
  learnMore: `I am learning React (optimisation track). Explain why useCallback may change nothing. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a child without memo, and a dependency that changes on each render), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
