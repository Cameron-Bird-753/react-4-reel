// Lesson b12, Bad variant: "+3" reads `count` from the same render three times
// and passes the same old value to every update. React keeps the last queued
// value, so one click adds 1, not 3: the state value is a snapshot, and this
// render's handlers keep reading that snapshot
// (docs/architecture/lessons-m6-spec.md section b12; docs/architecture/
// lesson-spec.md sections 5 and 11). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

export function PlusThreeIsOne() {
  const [count, setCount] = useState(0);

  function addThree() {
    // The same snapshot (0) is read three times: "0 + 1" is queued three times.
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }

  return (
    <div>
      <h3>+3 adds only one</h3>
      <p>{`Count: ${count}`}</p>
      <button type="button" onClick={addThree}>
        +3
      </button>
      <p>One click adds one, not three.</p>
    </div>
  );
}
