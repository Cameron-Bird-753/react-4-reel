// Field Guide entry: a derived value out of sync (lesson r02,
// docs/architecture/lesson-spec.md section 11 and the seed line "Derived value
// out of sync"). No demo: the section lists the entry without one, and i02 adds
// itself later. The cause is the pattern r02's Bad variant shows: a value that
// can be calculated is stored in state as well and written back by an effect.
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
            'Change the data (add or remove an item) and read both hooks straight after the action: items already has the new list while total still shows the previous value.',
            'Read the component source: total is never calculated in the render body, only written inside a useEffect.',
          ],
        },
        {
          tool: 'Timeline (this lab)',
          steps: [
            'Open the Timeline and do the action that changes the list.',
            'Read the order: the render shows the old total, then an effect run starts, then a setState line for the total, then a second render with the new value.',
            'The extra render and the gap between the two hook values are the confirmation: the total has two owners, items and the effect.',
          ],
        },
      ],
      fix: 'Calculate the value during render instead: const total = items.reduce((sum, item) => sum + item.price, 0). Delete the total state and the effect that writes it. If the calculation is genuinely expensive, wrap it in useMemo rather than adding state.',
    },
  ],
  concepts: ['pure-render', 'effects-sync'],
  lessons: ['r02'],
  learnMore: `I am learning React (reading level). Explain why a derived value such as a total goes out of sync, and how to calculate it correctly. I understand props, state, rendering and effects.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions, and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
