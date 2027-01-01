// Field Guide entry: a derived value out of sync (lessons r02 and i02,
// docs/architecture/lesson-spec.md section 11 and the seed line "Derived value
// out of sync"). The cause is the pattern r02's Bad variant shows and i02
// teaches: a value that can be calculated is stored in state as well and written
// back by an effect. The demo now reuses i02's Good CartTotals and its Bad
// sync-with-effect variant.
import {
  goodCartTotalsVariant,
  syncWithEffectVariant,
} from '../../../lessons/intermediate/i02-derived-state/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'derived-value-out-of-sync',
  symptom:
    'A total, count or filtered list is briefly wrong, updates one step late, or stops matching the data it is supposed to summarise after a change.',
  plainSymptom: 'Derived value out of sync',
  category: 'state',
  causes: [
    {
      cause:
        'A value that can be calculated from props or state is also stored in state, and an effect writes the calculation back into that second copy: const [total, setTotal] = useState(0); useEffect(() => setTotal(items.reduce(...)), [items]). The render that changes items still reads the old total, and the effect schedules another render just to copy it.',
      howToConfirm: [
        {
          tool: 'React DevTools hooks',
          steps: [
            'Select the component in React DevTools > Components and read the Hooks panel in call order: there is an items hook and a separate total hook.',
            'Change the data (add or remove an item) and read both hooks: both show new values, because the effect has already run. The old total lasts for one commit only: a console.log in the component body shows it, and the Profiler shows the extra commit.',
            'Read the component source: total is never calculated in the render body, only written inside a useEffect.',
          ],
        },
        {
          tool: 'Timeline (this lab)',
          steps: [
            'Open the Timeline and do the action that changes the list.',
            'Read the order: the render shows the old total, then an effect run starts, then a setState line for the total, then a second render with the new value.',
            'The extra render that only copies the total is the confirmation: the total has two owners, items and the effect.',
          ],
        },
        {
          tool: "the i02 demo's Timeline and stale-total counter",
          steps: [
            'Select "Bad: total synced by an effect" and click Add teapot once: the cart grows, while the total and the free-shipping flag still show the old values for one commit.',
            'Read the Timeline for that click: render, commit, effect run, a setState line for the total, then a second render and commit. The demo counts the first one under "Commits with the old total".',
            'Switch to the Good variant and repeat: one render and one commit, with the totals calculated from the cart.',
          ],
        },
      ],
      fix: 'Calculate the value during render instead: const total = items.reduce((sum, item) => sum + item.price, 0). Delete the total state and the effect that writes it. If the calculation is genuinely expensive, wrap it in useMemo rather than adding state.',
    },
  ],
  demo: { good: goodCartTotalsVariant, bad: syncWithEffectVariant },
  concepts: ['pure-render', 'effects-sync'],
  lessons: ['r02', 'i02', 'i12', 'r12'],
  scene: 'derived-value',
  learnMore: `I am learning React (reading level). Explain why a derived value such as a total goes out of sync, and how to calculate it correctly. I understand props, state, rendering and effects.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
