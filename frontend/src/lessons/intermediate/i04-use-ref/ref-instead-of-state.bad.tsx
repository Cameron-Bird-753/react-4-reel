// Lesson i04, Bad variant 3: the click count lives in a ref. Clicking changes
// the number the code holds, but a ref change never schedules a render, so the
// screen keeps showing the first value
// (docs/architecture/lessons-m13-spec.md section i04).
import { useRef } from '@lab/react';

export function RefInsteadOfState() {
  const clicks = useRef(0);

  return (
    <div>
      <h3>Counter kept in a ref</h3>
      <p>Clicks: {clicks.current}</p>
      <button
        type="button"
        onClick={() => {
          clicks.current += 1;
        }}
      >
        Add one
      </button>
      <p>
        Click the button: the ref changes, but a ref change does not re-render, so the
        screen stays at 0.
      </p>
    </div>
  );
}
