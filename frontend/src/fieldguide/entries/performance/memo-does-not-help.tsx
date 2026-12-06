// Field Guide entry: memo does not help because its props are new on every
// render (docs/architecture/lesson-spec.md section 11 and the seed line
// "`memo` doesn't help"). The demo reuses the a02 Good grid and the Bad
// "memo new props" grid, so the learner can compare the same row with stable
// props and with a new style object and inline handler on each keystroke.
import {
  goodGridVariant,
  memoNewPropsVariant,
} from '../../../lessons/advanced/a02-memoisation/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'memo-does-not-help',
  symptom:
    'A component is wrapped in memo, yet it still re-renders on every parent render. The parent passes a new object, array or function as a prop on each render, so memo compares two different references and cannot skip the render.',
  plainSymptom: "memo doesn't help",
  category: 'performance',
  causes: [
    {
      cause:
        'The parent builds an object or array prop inside its render, such as a style object or a filtered list, so the child receives a new reference on every render even when the data is unchanged.',
      howToConfirm: [
        {
          tool: 'the render counts on screen (lesson a02)',
          steps: [
            'Open the a02 Good grid, note the Queue row count, type in the filter and compare: the count stays.',
            'Switch to the Bad "memo new props" variant and do the same: the Queue count rises by one per keystroke even though the row data did not change.',
          ],
        },
        {
          tool: 'React DevTools Profiler',
          steps: [
            'Record one keystroke in the Bad variant and open the commit: every visible row is listed as having rendered.',
            'Select a row and open "Why did this render?": it reports changed props, and the props diff shows a new object for style.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the memoised child and read the JSX that passes its props: an object or array literal in the parent render is a new reference every time.',
            'Trace where the value comes from: a module-level object or a useMemo result keeps its identity, a literal does not.',
          ],
        },
      ],
      fix: 'Pass a stable reference: move a constant object to module level, memoise a derived object or array with useMemo, or pass the primitive the child needs (a boolean selected instead of a style object) so memo can compare it with Object.is.',
    },
    {
      cause:
        'The parent passes an inline arrow function as a prop, such as onClick={() => select(row.id)}, or recreates a callback on every render, so the function prop has a new identity each time.',
      howToConfirm: [
        {
          tool: 'React DevTools Profiler',
          steps: [
            'Record a keystroke in the a02 Bad "memo new props" grid: the rows render although their name and value are unchanged.',
            'Select a row and read "Why did this render?": the changed props include the handler, whose value is a new function.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the handler prop: an arrow function written in the parent JSX is created during that render.',
            'Check whether the handler depends on changing values: if it only calls a stable setter, a useCallback with a stable dependency list gives it the same identity.',
          ],
        },
        {
          tool: 'the render counts on screen (lesson a02)',
          steps: [
            'Compare the Good grid, which keeps its handler with useCallback, with the Bad grid, which writes the handler inline.',
            'Type the same filter in both and compare the row counts: the Good count stays, the Bad count climbs.',
          ],
        },
      ],
      fix: 'Keep the handler with useCallback and list only the values it reads, or define it once at module level when it needs nothing from the render. Pass the row id through the argument rather than closing over it in a new function. A parent that re-renders for another reason can also move the row list into its own memoised component so the handler is not recreated at all.',
    },
  ],
  demo: { good: goodGridVariant, bad: memoNewPropsVariant },
  concepts: ['identity'],
  lessons: ['a02', 'a12'],
  learnMore: `I am learning React (advanced level). Explain why memo sometimes does not stop a component from re-rendering. I understand components, props, state, rendering and referential equality.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a new object prop and a new function prop), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
