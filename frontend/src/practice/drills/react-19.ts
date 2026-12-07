// React 18 -> 19 drills: docs/architecture/practice-spec.md section 2. Each
// drill trains the Field Guide entry named by `entryId`; a React 18/19 claim
// names its react.dev page (practice-spec section 0).
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'react19-effects-run-twice',
    entryId: 'effects-run-twice-after-upgrade',
    snippet: `useEffect(() => {
  sendAnalytics('page-view');
}, []);`,
    question: 'After upgrading to React 19, the development build sends the analytics event twice on mount. What is the cause?',
    choices: [
      'React 19 runs every effect twice in production too.',
      'The empty dependency array is invalid in React 19.',
      'Development StrictMode runs setup, cleanup and setup again to surface missing cleanups, so the effect runs twice in dev; make it idempotent or return a cleanup.',
      'sendAnalytics must be wrapped in useCallback.',
    ],
    answer: 2,
    why: 'StrictMode intentionally runs an extra setup and cleanup in development to reveal effects that are not safe to re-run; this is not a production double-send. Make the effect idempotent or undo its work in a cleanup (react.dev/reference/react/StrictMode).',
  },
  {
    id: 'react19-ref-prop',
    entryId: 'forwardref-everywhere',
    snippet: `const Input = forwardRef(function Input(props, ref) {
  return <input {...props} ref={ref} />;
});`,
    question: 'In React 19, why is forwardRef no longer needed for a function component that forwards a ref?',
    choices: [
      'React 19 passes ref as a normal prop, so the component can accept and pass it on directly.',
      'Refs became plain strings again in React 19.',
      'forwardRef was removed in React 18.',
      'Only class components may receive refs in React 19.',
    ],
    answer: 0,
    why: 'In React 19 a function component can take ref as a prop, and forwardRef is no longer required; it still works for compatibility (react.dev/reference/react/forwardRef).',
  },
];

export default drills;
