// Field Guide entry: forwardRef everywhere, or a ref that never arrives
// (lesson a10, docs/architecture/lesson-spec.md section 11 and the seed line
// "`forwardRef` everywhere / ref not passed"). React 19 passes `ref` to a
// function component as a regular prop, so the React 18 wrapper is not needed;
// a component that does not declare the ref prop still never sees the ref.
import type { FieldGuideEntry } from '../../entries';

const entry: FieldGuideEntry = {
  id: 'forwardref-everywhere',
  symptom:
    'A function component is wrapped in forwardRef even though the app runs React 19, or a parent sets ref on a function component and ref.current stays null because the component never accepts or forwards it.',
  plainSymptom: 'forwardRef everywhere, or a ref that never arrives',
  category: 'react-19',
  causes: [
    {
      cause:
        'The component still uses the React 18 forwardRef wrapper. React 19 passes ref to a function component as a regular prop, so `forwardRef((props, ref) => ...)` is no longer needed (react.dev says it will be deprecated in a future release): it adds a wrapper, hides the ref from the props type, and keeps the old second-argument shape in code that could read `function ChartPanel({ ref })`.',
      howToConfirm: [
        {
          tool: 'the component file and a project search',
          steps: [
            'Read the component signature: `forwardRef((props, ref) => ...)` takes ref as a second argument, while React 19 props can declare `ref` directly.',
            'Search the folder for `forwardRef(`: each match is a component that could receive ref as a prop instead.',
            'Open the React DevTools Components tree: the component appears under a ForwardRef wrapper, and its props do not include ref the way a plain function component shows it.',
          ],
        },
        {
          tool: 'react.dev upgrade guide',
          steps: [
            'Read the "ref as a prop" section of the React 19 release post (https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop).',
            'Compare its before and after examples with the component: the after example declares ref in props and drops forwardRef.',
            'The forwardRef reference page says it is no longer necessary in React 19 and will be deprecated in a future release (https://react.dev/reference/react/forwardRef).',
          ],
        },
      ],
      fix: 'Drop the forwardRef wrapper and declare ref in the component props, for example `function ChartPanel({ ref }: { ref?: Ref<ChartHandle> })`. Keep useImperativeHandle to decide what the parent receives. Leave forwardRef in place only if the app still supports React 18.',
    },
    {
      cause:
        'The ref is passed to a function component that does not accept it. In React 18 this happened whenever a component that needed to forward a ref was not wrapped in forwardRef; in React 19 it happens when the component receives ref but never passes it on. The parent\'s ref object is created but never attached, so ref.current is null.',
      howToConfirm: [
        {
          tool: 'the parent and React DevTools',
          steps: [
            'Log or inspect the parent\'s ref after mount: ref.current is null even though the child is on screen.',
            'Read the child component\'s source: ref is never read from its props, or is never put on an element or passed to useImperativeHandle.',
            'Switch the parent to a ref callback and log its argument: it is never called for that component, which confirms the ref never reached a host element or a handle.',
          ],
        },
        {
          tool: 'a temporary callback ref',
          steps: [
            'Pass `ref={(node) => console.log(node)}` to the child and watch the Console: no line for a component that ignores the prop.',
            'Read ref from the child\'s props and attach it to an element or to useImperativeHandle: the callback runs after the commit and receives the element or the handle.',
          ],
        },
      ],
      fix: 'Declare the ref in the child\'s props and attach it where it belongs: on the element React should own the reference to, or through useImperativeHandle when the parent should call methods instead of touching the DOM. If the parent needs behaviour, expose a method; do not hand over the DOM node.',
    },
  ],
  concepts: ['semantic-dom'],
  lessons: ['a10'],
  versions: {
    same: 'useImperativeHandle works the same way in React 18 and React 19: it defines the object that ref.current becomes, and the parent can call only the methods that object exposes.',
    changed: {
      r18: 'A function component that accepted a ref was wrapped in forwardRef: `const ChartPanel = forwardRef((props, ref) => ...)`, with the ref as the second argument.',
      r19: 'A function component receives ref as a regular prop: `function ChartPanel({ ref })`, and forwardRef is no longer needed; react.dev says it will be deprecated in a future release.',
      note: 'The change is how the ref reaches the component. A ref that points at a DOM node still lets the parent edit markup by hand, and React still overwrites that edit the next time it renders a different text there.',
    },
    newIn19: true,
    source: [
      'https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop',
      'https://react.dev/reference/react/forwardRef',
    ],
  },
  learnMore: `I am learning React (advanced level). Explain ref as a prop in React 19 and what forwardRef did in React 18. I understand components, props, state, refs, useImperativeHandle and the rules of hooks.
1. Explain it in plain language first, then technically.
2. Show a correct example and 2 common wrong versions (a React 19 component still wrapped in forwardRef, and a component that never accepts the ref so ref.current stays null), and what goes wrong in each (what the user would see, and why).
3. Show how I would find the problem with browser DevTools or React DevTools.
4. Note anything that differs between React 18 and 19.
5. Give me a short code snippet to review with a hidden bug, and wait for my answer.`,
};

export default entry;
