// Field Guide entry: two widgets show different values for a moment
// (docs/architecture/lessons-m16-spec.md section a08 "Field Guide"). The demo
// reuses the lesson's Good metrics store and its Bad effect-copy variant, so
// the learner sees a commit line with two different numbers during a burst and
// the same burst staying in step in the Good variant.
import {
  effectCopyVariant,
  goodMetricsVariant,
} from '../../../lessons/advanced/a08-external-stores/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'widgets-disagree-mid-update',
  symptom:
    'Two widgets show different values for a moment: during a fast update one part of the page shows the new number while another part still shows the old one, until a later render makes them agree.',
  plainSymptom: 'Two widgets show different values for a moment',
  category: 'state',
  causes: [
    {
      cause:
        'Each widget copies the shared store into its own state, and the copy is written in an effect after the commit. The widgets’ effects land at different times (one waits for a slow chart), so a commit can contain a new value from one widget and an old value from the other. React has no reason to compare those separate state values with the store before it paints.',
      howToConfirm: [
        {
          tool: 'This entry’s demo and its commit log',
          steps: [
            'Select the Bad "every widget keeps its own copy" variant and press "Send a burst of metric updates".',
            'Read the commit log: a line such as "14 / 13 - two widgets disagree" is one committed frame with two values of the same store.',
            'Watch the line that follows: the slow widget catches up, so the disagreement is real but temporary. Select the Good variant and repeat the burst: no line ever shows two different numbers.',
          ],
        },
        {
          tool: 'React DevTools and the Timeline',
          steps: [
            'In React DevTools > Components, select each widget: the copy variant gives each one its own jobsPerMinute state, while the Good variant shows the external-store subscription and no local copy.',
            'Read the Timeline in order: the store update is followed by one widget’s state copy, a commit with the old number next to a new one, the second widget’s copy, and a commit where both agree.',
            'Compare with the Good variant: both widgets re-render from the same snapshot in one commit, so the Timeline has one commit per store update.',
          ],
        },
      ],
      fix: 'Read the store with useSyncExternalStore(store.subscribe, store.getSnapshot) in every widget instead of copying it into local state, and keep getSnapshot returning the same object until the store really changes. If the value must live in React state, hold it in one owner above the widgets and pass it down, so one commit writes every display.',
    },
  ],
  demo: { good: goodMetricsVariant, bad: effectCopyVariant },
  concepts: ['ownership'],
  lessons: ['a08', 'a12'],
  learnMore: `I am learning React (advanced level). Explain why two widgets show different values for a moment during a fast update. I understand state, effects, subscriptions and the commit phase.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (copying a store into state in an effect, and keeping a separate copy per widget), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
