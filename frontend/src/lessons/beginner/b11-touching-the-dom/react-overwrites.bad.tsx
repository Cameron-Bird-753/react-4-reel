// Lesson b11, Bad variant: "Make red" writes the label's text and colour
// straight into the DOM. React's last render still says "Clicked 0 times", so
// when the counter changes React writes its own text again and "Done!" is gone;
// the colour stays, because React never rendered that style and does not know
// it exists. React compares the new render with its previous render, not with
// the DOM (docs/architecture/lessons-m6-spec.md section b11;
// docs/architecture/lesson-spec.md sections 5 and 11). Typed TypeScript: typed
// props, no `any`.
import { useState } from '@lab/react';

export function ReactOverwrites() {
  const [count, setCount] = useState(0);

  function makeRed() {
    const label = document.getElementById('b11-counter-label');
    if (label === null) {
      return;
    }
    // The direct DOM edit: text and colour are both written by hand here.
    label.textContent = 'Done!';
    label.style.color = 'red';
  }

  return (
    <div>
      <h3>React overwrites your change</h3>
      <p id="b11-counter-label">{`Clicked ${count} times`}</p>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        Click counter
      </button>
      <button type="button" onClick={makeRed}>
        Make red
      </button>
    </div>
  );
}
