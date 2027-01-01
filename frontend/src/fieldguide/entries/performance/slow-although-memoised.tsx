// Field Guide entry for the Optimisation track
// (docs/architecture/visuals-spec.md section 3, lesson-spec.md section 11).
import { goodVariant, memoTheCheapVariant } from '../../../lessons/optimisation/o01-measure-first/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'slow-although-memoised',
  symptom:
    'memo, useMemo and useCallback are all over the code, and the page is still slow.',
  plainSymptom: 'Slow although everything is memoised',
  category: 'performance',
  causes: [
    {
      cause:
        'The slow part is not the memoised one. Cheap components were protected, and the one that takes the time was not.',
      howToConfirm: [
        {
          tool: 'React DevTools Profiler',
          steps: [
            'Record the slow action and open the Ranked view. The longest bar is where to start.',
          ],
        },
        {
          tool: 'the costs on screen (lesson o01)',
          steps: [
            'Open "memo on the cheap part" and type: the label is skipped, the chart is not.',
          ],
        },
      ],
      fix: 'Measure first, fix the longest bar, measure again. Take out memoisation that saves nothing.',
    },
    {
      cause:
        'The time is not spent in React at all: a slow request, a large picture, layout, or the first render of a very long list.',
      howToConfirm: [
        {
          tool: 'the Performance panel of the browser',
          steps: [
            'Record the action and see whether the time is in scripting, rendering or waiting for the network.',
          ],
        },
      ],
      fix: 'Fix that cause. memo can only skip renders of components that were rendered before.',
    },
  ],
  demo: { good: goodVariant, bad: memoTheCheapVariant },
  concepts: ['pure-render'],
  lessons: ['o01', 'o06', 'r11'],
  learnMore: `I am learning React (optimisation track). Explain why a page can be slow although everything is memoised. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (memo on cheap components only, and a slow part outside React), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
