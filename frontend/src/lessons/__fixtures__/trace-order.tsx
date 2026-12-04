// Demo fixture for the StrictMode/order tests (engine-spec section 7): state
// plus one passive effect, so the order test can observe every lifecycle step.
import { useEffect, useState } from '@lab/react';

export function StateAndEffect() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    return () => {};
  }, []);

  return (
    <button type="button" onClick={() => setCount((value) => value + 1)}>
      Count: {count}
    </button>
  );
}
