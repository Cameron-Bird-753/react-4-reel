// Field Guide entry: components far away from an input re-render on every
// keystroke because a context value they read is rebuilt or carries the typed
// value (lesson i07, docs/architecture/lesson-spec.md section 11 and the seed
// line "Everything re-renders when I type"). The demo reuses i07's Good
// ChatRooms and its Bad new-value-object variant.
import {
  goodChatRoomsVariant,
  newValueObjectVariant,
} from '../../../lessons/intermediate/i07-context-rerender/variants';
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'everything-rerenders-when-typing',
  symptom:
    'While typing in an input, components that show unrelated data re-render on every keystroke even though their props and state did not change, because a context value they consume changes identity or carries the typed value.',
  plainSymptom: 'Everything re-renders when I type',
  category: 'context',
  causes: [
    {
      cause:
        'The provider creates its context value as a new object literal during render. Even when the fields a consumer reads are unchanged, the object has a new identity, so React treats the value as changed and re-renders every consumer of that context.',
      howToConfirm: [
        {
          tool: 'React DevTools > Components (context value and renders)',
          steps: [
            'Select a component that re-renders although its own props and state did not change, and check that it calls useContext.',
            'Walk up to the nearest provider, select it, and type one character: its value has the same fields but is a fresh object, and the consumer renders again.',
            'In the i07 demo, select "Bad: a new value object on every render" and watch the room list render count rise with each keystroke; in the Good variant the count stays.',
          ],
        },
        {
          tool: 'React DevTools > Profiler ("Why did this render?")',
          steps: [
            'Record a commit while typing one character and select the component that should not have rendered.',
            'Open "Why did this render?": it says "Context changed" rather than new props or new state.',
            'Find the provider above it and read its value prop: a new object literal created during render, or a memoised object whose dependencies include the typed value.',
          ],
        },
      ],
      fix: 'Create the value once outside the component when it is constant, or wrap it in useMemo with only the values it contains as dependencies. If the value still changes on every keystroke, split the context: put the fast-changing value (the draft) in its own context, so a component that reads only the stable part is not a consumer of the changing one. Passing the stable children through the provider component also keeps the state owner from recreating them on every render.',
    },
    {
      cause:
        'One context carries several unrelated values and is memoised, but the typed value is part of it. The memoised object changes on every keystroke, so every consumer re-renders, including components that read only the other fields.',
      howToConfirm: [
        {
          tool: 'The provider source',
          steps: [
            'Read the useMemo call and its dependency array: if the typed value is a dependency, the memoised object changes on every keystroke.',
            'List the fields the context carries and the fields each consumer reads: a consumer that reads one stable field is still subscribed to the whole object.',
            'Switch to the i07 "Bad: one big context, even memoised" variant: the room list render count climbs even though useMemo is there.',
          ],
        },
        {
          tool: 'React DevTools > Highlight updates',
          steps: [
            'Switch on "Highlight updates when components render".',
            'Type one character and note every outlined component: the outline shows the subtree that the context change reached.',
            'Compare with the i07 Good variant, where the typing preview and the board that holds the composer are outlined, but the room list gets no outline of its own.',
          ],
        },
      ],
      fix: 'Split the context by how often each value changes: a stable context for the user or the theme, and a separate context for the fast-changing draft. Keep each context value small, and memoise it when its parts are stable. A component then subscribes only to the value it reads.',
    },
  ],
  demo: { good: goodChatRoomsVariant, bad: newValueObjectVariant },
  concepts: ['identity'],
  lessons: ['i07', 'i12', 'r12'],
  learnMore: `I am learning React (intermediate level). Explain why a context value causes components to re-render when I type, and how memoising and splitting contexts change that. I understand components, props, state, rendering, createContext, providers and useContext.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a new value object on every render, and one memoised but too broad context value), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
