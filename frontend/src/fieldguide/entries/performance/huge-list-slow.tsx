// Field Guide entry: a huge list is slow because every row renders at once
// (docs/architecture/lesson-spec.md section 11 and the seed line "Huge list is
// slow"). Lesson a02 shows the per-row memo part; this entry explains why memo
// alone is not enough for thousands of rows and names virtualisation as the
// next step. No demo: the a02 grids are small on purpose, so the idea is
// explained in text.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'huge-list-slow',
  symptom:
    'A list with hundreds or thousands of rows makes the page slow: typing in its filter lags, scrolling stutters, and a Profiler commit shows a long render with every row taking part, even when only a few rows are visible on screen.',
  plainSymptom: 'Huge list is slow',
  category: 'performance',
  causes: [
    {
      cause:
        'The list renders every row at once. Thousands of component instances and DOM nodes are created and updated on the first render and on every filter or sort change, although the screen can show only a few dozen rows.',
      howToConfirm: [
        {
          tool: 'React DevTools Profiler',
          steps: [
            'Record while typing one character in the filter, then open the commit: the flamegraph is a long row of the same component and the commit time is large.',
            'Count the rows in the commit, then compare with the number of rows actually visible on screen: the difference is the wasted work.',
          ],
        },
        {
          tool: 'browser Elements panel',
          steps: [
            'Count the list item nodes in the Elements tree: the DOM holds every row, not just the visible window.',
            'Type in the filter and watch how many nodes are added and removed for one keystroke.',
          ],
        },
        {
          tool: 'Performance panel',
          steps: [
            'Record a few keystrokes and read the long tasks: layout and paint of the full list dominate the time, next to the React render.',
          ],
        },
      ],
      fix: 'Virtualise the list: render only the rows in the visible window plus a small overscan, keep the rest as placeholders, and update the window on scroll. Pagination is the simpler version when the interaction allows it. The a02 section explains the idea in text; no virtualisation package is installed in this project.',
    },
    {
      cause:
        'Each row does expensive work during render: filtering, sorting, parsing or formatting its data on every render, often with a new object or function prop that defeats memo. The per-row cost multiplies by the number of rows.',
      howToConfirm: [
        {
          tool: 'React DevTools Profiler',
          steps: [
            'Record a filter keystroke and open the ranked view: the rows near the top are the ones with the expensive render, not the whole page.',
            'Select a row and read "Why did this render?": repeated renders with unchanged data point at an unstable prop.',
          ],
        },
        {
          tool: 'the render counts on screen (lesson a02)',
          steps: [
            'Use the a02 Good grid as the model: a memoised row with stable props stops rendering when the filter changes.',
            'Compare with the Bad "new props each render" grid, where every row keeps rendering because its props are new.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find work inside the row or inside the list map: a filter, sort or format call on every render is a candidate.',
            'Look for object, array and inline function props from the parent; they make each row render even when its own data did not change.',
          ],
        },
      ],
      fix: 'Compute the filtered, sorted and formatted data once for the list with useMemo and pass stable values to each row, then memoise the row itself when a profile shows it is worth it. Keep the expensive formatting out of the render path where possible. For thousands of rows, combine stable memoised rows with virtualisation; memo alone still instantiates every row on the first pass.',
    },
  ],
  concepts: [],
  lessons: ['a02'],
  scene: 'windowing',
  learnMore: `I am learning React (advanced level). Explain how to keep a very large list fast in React. I understand components, props, rendering, memo and lists with keys.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (rendering every row at once, and expensive per-row work on every render), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
