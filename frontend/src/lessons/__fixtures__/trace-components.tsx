// Components for the trace wrapper tests (engine-spec section 5). Every
// non-test `.tsx` file here is a demo file, so a fixture's JSX goes through the
// lab runtime and gets its child components wrapped.
import { useState } from '@lab/react';

export function NoHooks() {
  return <p>No hooks here</p>;
}

export function Sibling() {
  return <span>Sibling</span>;
}

export function SiblingPair() {
  return (
    <>
      <Sibling />
      <Sibling />
    </>
  );
}

export function HookedCounter() {
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount((value) => value + 1)}>
      Count: {count}
    </button>
  );
}
