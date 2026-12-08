// Field Guide entry: a component renders twice in development (lesson b10,
// docs/architecture/lesson-spec.md section 11 and the seed line "Component
// renders twice in dev"). The first cause is the StrictMode check every learner
// sees; the second is a real double render that StrictMode only exposes.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'renders-twice-in-dev',
  symptom:
    'In development a component function runs twice for one change, so a console line, a counter or a request appears twice, while the production build runs it once.',
  plainSymptom: 'Component renders twice in dev',
  category: 'rendering',
  causes: [
    {
      cause:
        'StrictMode runs a component\'s render twice in development on purpose. It is a check for impure renders: the second call must produce the same output as the first. It happens only in development; production builds are not affected.',
      howToConfirm: [
        {
          tool: 'Timeline (lesson b10 demos)',
          steps: [
            'Open lesson b10, turn StrictMode on, press Reset and read the first render lines: the component renders twice and the second line ends with "(dev-only re-run)".',
            'With StrictMode off (the default), press Reset: one render line appears for the same change.',
            'Compare with the built app: the duplicate line is gone, which is why the check is called development-only.',
          ],
        },
        {
          tool: 'Timeline and StrictMode on/off',
          steps: [
            'In the Bad "a side effect in render" variant, type one letter with StrictMode off: count the render lines.',
            'Turn StrictMode on, Reset and type the same letter: the count doubles and the extra lines end with "(dev-only re-run)".',
            'If render is pure, only the extra lines differ between the two modes; the visible result and the committed output stay the same.',
          ],
        },
      ],
      fix: 'Leave StrictMode on and keep the render pure. Move writes, requests and random values into event handlers or effects, where they happen once per real action rather than once per render. Do not remove StrictMode to hide the second call; it is showing a real impurity or a missing cleanup.',
    },
    {
      cause:
        'A real double render happens when something asks React to render again after it has already rendered: a state setter called during render, an effect with no dependency array that sets state on every run, or a remount caused by a changed key. This double render happens with StrictMode off too.',
      howToConfirm: [
        {
          tool: 'Timeline and the State & leaks panel',
          steps: [
            'Turn StrictMode off and repeat the action. If the component still renders twice, the extra render is real and not the development check.',
            'Read the Timeline in order: a setState line between two render lines means the component asked for the second render itself.',
            'Look for an effect with no dependency array that calls a setter; each run schedules another render. A changed key in the parent shows as unmount then mount.',
          ],
        },
        {
          tool: 'Console and the component code',
          steps: [
            'Log once at the top of the component and once in each setter call, then repeat the action and compare the order of the lines.',
            'If a setter runs while the component is rendering, move it out of render into an event handler or an effect with the values it needs in the dependency array.',
          ],
        },
      ],
      fix: 'Keep the update out of render. Derive values during render instead of storing them; call setters from event handlers or effects; give an effect that sets state the dependencies it actually reads, so it does not run on every render.',
    },
  ],
  concepts: ['pure-render'],
  lessons: ['b10'],
  learnMore: `I am learning React (beginner level). Explain why a component renders twice in development and how to tell the StrictMode check from a real double render. I understand components, props, state and the render/commit split.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (an impure render under StrictMode, and a state update that renders again), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
