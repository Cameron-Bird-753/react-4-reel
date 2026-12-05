// Lesson b14, Bad variant: "Add to cart" is a <div onClick>. A mouse click
// works, but the div is not focusable, has no button role and handles no keys,
// so Tab skips it and Enter or Space do nothing (docs/architecture/
// lessons-m7-spec.md section b14; docs/architecture/lesson-spec.md sections 5
// and 11). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

export function DivOnClick() {
  const [cart, setCart] = useState(0);

  return (
    <div>
      <h3>The div is not a button</h3>
      <a href="#/field-guide">Details</a>
      <div
        onClick={() => setCart((count) => count + 1)}
        style={{
          border: '1px solid #888',
          cursor: 'pointer',
          padding: '4px 8px',
          width: 'fit-content',
        }}
      >
        Add to cart
      </div>
      <button type="button">View cart</button>
      <p>{`Cart: ${cart} items`}</p>
      <p>The mouse adds an item; Tab skips the div and Enter or Space does nothing.</p>
    </div>
  );
}
