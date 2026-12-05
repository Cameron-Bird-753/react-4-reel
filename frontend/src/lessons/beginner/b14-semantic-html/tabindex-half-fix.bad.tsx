// Lesson b14, Bad variant: the half-fix. The div gets tabIndex={0} and an
// onKeyDown handler for Enter, so Tab reaches it and Enter adds an item. Space
// still does nothing (the page scrolls instead), and the element still has no
// button role or accessible name beyond its text (docs/architecture/
// lessons-m7-spec.md section b14; docs/architecture/lesson-spec.md sections 5
// and 11). Typed TypeScript: typed props, no `any`.
import type { KeyboardEvent } from 'react';
import { useState } from '@lab/react';

export function TabIndexHalfFix() {
  const [cart, setCart] = useState(0);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // Only Enter was remembered; a real button also reacts to Space.
    if (event.key === 'Enter') {
      setCart((count) => count + 1);
    }
  }

  return (
    <div>
      <h3>A div with half the keyboard</h3>
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        style={{
          border: '1px solid #888',
          cursor: 'pointer',
          padding: '4px 8px',
          width: 'fit-content',
        }}
      >
        Add to cart
      </div>
      <a href="#/field-guide">Details</a>
      <p aria-live="polite">{`Cart: ${cart} items`}</p>
      <p>Enter adds an item; Space does nothing and the page scrolls instead.</p>
    </div>
  );
}
