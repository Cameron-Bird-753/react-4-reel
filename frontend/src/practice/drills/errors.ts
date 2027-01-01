// Error drills: docs/architecture/practice-spec.md section 2. Each drill
// trains the Field Guide entry named by `entryId`.
import type { Drill } from '../types';

const drills: Drill[] = [
  {
    id: 'errors-undefined-read',
    entryId: 'cannot-read-properties-of-undefined',
    snippet: `function Price({ product }: { product?: { price: number } }) {
  return <p>{product.price.toFixed(2)}</p>;
}`,
    question: 'The page renders this before the product has loaded. What happens?',
    choices: [
      'It shows 0.00.',
      "A TypeError is thrown: cannot read properties of undefined (reading 'price').",
      'React suspends the component until product arrives.',
      'React skips the component.',
    ],
    answer: 1,
    why: 'product is optional, but the body dereferences it anyway. Guard the missing value (return a placeholder or use optional chaining), and make the loading state explicit so render never reads data it does not have.',
  },
  {
    id: 'errors-boundary-scope',
    entryId: 'boundary-does-not-catch',
    snippet: `function App() {
  return (
    <ErrorBoundary>
      <button onClick={() => { throw new Error('click failed'); }}>Throw</button>
    </ErrorBoundary>
  );
}`,
    question: 'The learner clicks the button; the Console shows the error, but the boundary shows no fallback. Why did the boundary not catch it?',
    choices: [
      'Error boundaries only catch errors thrown during rendering or in lifecycle methods, not in event handlers; catch this one in the handler.',
      'Error boundaries only catch async errors.',
      'The boundary must be an async component.',
      'Button errors are silent, so nothing can catch them.',
    ],
    answer: 0,
    why: "Event handlers run outside React's render, so an error thrown there is not passed to the nearest boundary. Wrap the handler body in try/catch and show the failure in state; keep the boundary for render-time errors.",
  },
];

export default drills;
