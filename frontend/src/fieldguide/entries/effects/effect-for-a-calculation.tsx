// Field Guide entry: an effect used for something that is just a calculation or
// a reaction to an event (lesson i02, docs/architecture/lesson-spec.md section
// 11 and the seed line "Effect used for something that's just a calculation or
// an event"). The demo reuses i02's Good CartTotals and its Bad effect-chain
// variant.
import {
  effectChainVariant,
  goodCartTotalsVariant,
} from '../../../lessons/intermediate/i02-derived-state/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'effect-for-a-calculation',
  symptom:
    'An effect exists only to work out a value from props or state and write it into another state, or to react to a click that already had a handler; one action then costs an extra render, and under StrictMode the work can happen twice.',
  plainSymptom: 'Effect used for a calculation or an event',
  category: 'effects',
  causes: [
    {
      cause:
        'The effect copies a calculation into state: const [total, setTotal] = useState(0); useEffect(() => setTotal(items.reduce(...)), [items]). The effect runs after the commit, so the commit that changed items still has the old total (the browser may paint it), and the setState schedules a second render only to store a value the render could have calculated. A chain of such effects adds one render per link.',
      howToConfirm: [
        {
          tool: "the i02 demo's Timeline",
          steps: [
            'Select "Bad: effect chain" and click Add one once: the Timeline shows four render and commit pairs for a single click.',
            'Read the pairs in order: the first render handles the click, then an effect run and a setState line start each following render.',
            'Switch to the Good variant: items, subtotal and free shipping are calculated from the cart, and one click produces one render and one commit.',
          ],
        },
        {
          tool: 'React DevTools hooks and the component source',
          steps: [
            'Select the component and read its hooks: a state value that is never set from a handler or a request, only from an effect, is a copy of a calculation.',
            'Read the source: if no handler or async response calls that setter, the setter is being used to keep a derived value in sync.',
            'Search the effect for a setState call whose argument could be computed in the render body; that is the extra render.',
          ],
        },
      ],
      fix: 'Calculate the value in the render body and delete the state and the effect that writes it. Keep useState for data an event handler, a request or the user changes, and reach for useMemo only when the calculation itself is measurably expensive.',
    },
    {
      cause:
        'The effect reacts to an event instead of the event handler doing the work: a click sets a flag in state, an effect watches the flag and performs the action. The click now costs two renders, and StrictMode runs mount effects twice in development, so an effect that sends or logs on mount repeats the action.',
      howToConfirm: [
        {
          tool: 'Timeline and the Console',
          steps: [
            'Do one click and read the Timeline: the click handler only sets the flag (a setState line), then a render and a commit, and only then an effect run does the work.',
            'Put console.log at the top of the effect and click once: the action logs after the second commit, not inside the handler that knew the user acted.',
            'StrictMode does not double a click. It runs effects twice only on mount, so an effect that sends something as soon as the component appears sends it twice.',
          ],
        },
        {
          tool: 'the component source',
          steps: [
            'Find the flag state and the effect that depends on it. If nothing outside React needs to be synchronised, the work belongs in the handler that set the flag.',
            'Check whether the handler already has the value the effect reads: if it does, the effect is only moving the work one commit later.',
          ],
        },
      ],
      fix: 'Run event work in the event handler: the click handler already knows the user acted and has the current values. Keep effects for synchronising with something outside React (a timer, a listener, a request, an external store), where the effect run after commit is the point.',
    },
  ],
  demo: { good: goodCartTotalsVariant, bad: effectChainVariant },
  concepts: ['pure-render', 'effects-sync'],
  lessons: ['i02'],
  scene: 'derived-value',
  learnMore: `I am learning React (intermediate level). Explain when an effect is the wrong tool: an effect that only calculates a value, and an effect that only reacts to a click. I understand function components, props, useState, useEffect, render versus commit and StrictMode's development double runs.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
