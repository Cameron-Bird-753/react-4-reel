// Lesson b14, Bad variant: an <a> used as a button without an href, and
// outline: none removes its focus indicator. An anchor with no href is not a
// real link and is not in the Tab order, so keyboard users never reach it; the
// inline style would hide its focus if it could take any (docs/architecture/
// lessons-m7-spec.md section b14; docs/architecture/lesson-spec.md sections 5
// and 11). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

export function LinkWithoutHref() {
  const [cart, setCart] = useState(0);

  return (
    <div>
      <h3>A link that is not a link</h3>
      <a
        onClick={() => setCart((count) => count + 1)}
        style={{
          color: '#1f5fbf',
          cursor: 'pointer',
          outline: 'none',
          textDecoration: 'underline',
        }}
      >
        Add to cart
      </a>
      <button type="button">View cart</button>
      <p>{`Cart: ${cart} items`}</p>
      <p>The mouse adds an item; Tab skips the anchor because it has no href.</p>
    </div>
  );
}
