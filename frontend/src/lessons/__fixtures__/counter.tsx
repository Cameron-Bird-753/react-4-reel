// Demo fixture for the trace runtime tests: docs/architecture/engine-spec.md
// section 1 treats every non-test `.tsx` here as a demo file.
import { useState } from '@lab/react';

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        Add one
      </button>
    </div>
  );
}
