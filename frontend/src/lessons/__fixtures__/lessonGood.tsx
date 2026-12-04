// Demo fixture for the lesson page tests: the good variant. It imports the
// traced hooks from `@lab/react` like every lesson demo, so the code viewer's
// rewrite is exercised.
import { useState } from '@lab/react';

export function LessonGoodDemo() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Good demo count: {count}</p>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        Add one
      </button>
    </div>
  );
}
