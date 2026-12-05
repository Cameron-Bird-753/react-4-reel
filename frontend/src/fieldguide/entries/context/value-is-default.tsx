// Field Guide entry: a context consumer shows the default value because no
// provider sits above it (lesson i06, docs/architecture/lesson-spec.md section
// 11 and the seed line "Context value is the default, not the provided one").
// The demo reuses i06's Good ChatTheme and its Bad outside-provider variant.
import {
  goodChatThemeVariant,
  outsideProviderVariant,
} from '../../../lessons/intermediate/i06-context-basics/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'value-is-default',
  symptom:
    'A component shows the context default value (for example a "Guest" user) instead of the value the app provides, because no provider of that context sits above it in the tree.',
  plainSymptom: 'Context value is the default',
  category: 'context',
  causes: [
    {
      cause:
        'The consumer is rendered outside the provider, or the provider wraps a sibling branch rather than this component. useContext looks only upwards, so a component with no provider above it receives the value that was passed to createContext and never sees the value provided elsewhere on the page.',
      howToConfirm: [
        {
          tool: "React DevTools > Components (nearest provider above)",
          steps: [
            'Select the component that shows the wrong value and walk up the Components tree: look for the nearest provider of that context. If there is none before the page root, the component is outside the provider.',
            'In the i06 demo, select "Bad: one item outside the provider": the two messages inside the provider show the current user, and the message in the second list has no provider between it and the root, so it shows "Guest".',
            'Switch to the Good variant and repeat: every message has the same provider above it and shows the current user.',
          ],
        },
        {
          tool: 'React DevTools hooks and the component source',
          steps: [
            'Read the consumer\'s useContext hook in the Components panel: it shows "Guest" for the item outside the provider and the provided user inside it.',
            'Select the provider in the tree and read its value prop: it holds the current user object, not the default.',
            'In the source, compare the provider boundaries with the places that render the consumer, and check that the consumer imports the same createContext object the provider uses rather than a second copy.',
          ],
        },
      ],
      fix: 'Move the consumer inside the provider, or lift the provider to the closest common parent so it covers every branch that needs the value. When the only reason to pass the value through a layout is placement, pass children instead so the layout does not need to know about it. If two modules each call createContext, export one context object and import it in both places.',
    },
  ],
  demo: { good: goodChatThemeVariant, bad: outsideProviderVariant },
  concepts: ['data-flow'],
  lessons: ['i06'],
  learnMore: `I am learning React (intermediate level). Explain why a component reads the default value from a context instead of the value the app provides. I understand components, props, createContext, providers and useContext.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a consumer outside the provider, and a consumer using a different context object), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
