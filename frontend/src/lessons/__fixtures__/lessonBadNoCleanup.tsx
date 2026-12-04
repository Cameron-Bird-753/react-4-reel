// Demo fixture for the lesson page tests: a bad variant whose effect has no
// cleanup. The body only writes a data attribute, so the fixture leaks no
// timers or listeners.
import { useEffect, useState } from '@lab/react';

export function LessonBadNoCleanupDemo() {
  const [count, setCount] = useState(0);

  // bad: this effect registers side effects and never cleans them up
  useEffect(() => {
    document.body.dataset.lessonBadDemo = String(count);
  });

  return (
    <div>
      <p>Bad demo count: {count}</p>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        Add one
      </button>
    </div>
  );
}
