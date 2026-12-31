// Field Guide entry: the render loop behind "Too many re-renders" (lesson b20,
// docs/architecture/lesson-spec.md section 11 and the seed line "Too many
// re-renders / infinite loop error"). The page stalls because one render keeps
// asking for the next one, and React stops it after a fixed count.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'too-many-re-renders',
  symptom:
    'The page freezes or goes blank and the Console says "Too many re-renders. React limits the number of renders to prevent an infinite loop", while the Timeline fills with render and setState lines.',
  plainSymptom: 'Too many re-renders',
  category: 'rendering',
  causes: [
    {
      cause:
        'A state setter is called during render, directly or through a function called in the JSX. Each render schedules another render, so React stops the loop after a fixed number and throws.',
      howToConfirm: [
        {
          tool: 'Console (your own app)',
          steps: [
            'Read the error message and the component it names.',
            'In your own copy, put console.log at the top of that component\'s body and reload: it prints many times with no click in between, then React gives up with the error.',
            'Remove the log once the loop is fixed.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Search the component body for setState calls outside event handlers, effects or timeouts; a call in the body runs on every render.',
            'Look for a function that is called in JSX, such as onClick={handle()}: the parentheses run it during render instead of passing it as the handler.',
            'Move the setter into an event handler or an effect, or derive the value during render instead of storing it.',
          ],
        },
      ],
      fix: 'Call setters from events or effects, not from render. Pass a function to the handler (onClick={handle}) and use an updater only in a handler. If the value can be computed from props or state, compute it during render instead of storing it.',
    },
    {
      cause:
        'An effect sets state on every run, and one of its dependencies is rebuilt on every render (an object, an array or an inline function). The render creates a new dependency, the effect runs, its setter renders again, and the loop continues. With useEffect this loop does not show "Too many re-renders" and does not throw: development React logs "Maximum update depth exceeded" in the Console and the renders keep going.',
      howToConfirm: [
        {
          tool: 'Timeline and the hooks lint rule',
          steps: [
            'Read the effect run lines: each one says the dependency changed, even when the visible data did not.',
            'Open the dependency array in the source: a value created in the component body (a new object, array or arrow function) has a new identity on every render.',
            'Run the lint command: the exhaustive-deps rule points at the value the effect reads, and the fix is to depend on a primitive or to build the object inside the effect.',
          ],
        },
        {
          tool: 'React DevTools > Components',
          steps: [
            'Select the component and read its hooks: the state value changes on every render, which confirms that the effect is setting it.',
            'Disable the effect for one attempt (comment it, then restore it) and repeat the interaction: the loop stops, which points at the effect, not at the render.',
          ],
        },
      ],
      fix: 'Depend on the primitive values the effect reads (id, step, query), build objects inside the effect, and keep derived values out of state. If the effect must set state, make sure the dependencies change only when the input really changes.',
    },
  ],
  concepts: ['pure-render', 'effects-sync'],
  lessons: ['b20'],
  learnMore: `I am learning React (beginner level). Explain the "Too many re-renders" error and what an infinite render loop is. I understand components, props, state, event handlers and effects.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a setter called in render, and an effect whose dependency is rebuilt every render), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
