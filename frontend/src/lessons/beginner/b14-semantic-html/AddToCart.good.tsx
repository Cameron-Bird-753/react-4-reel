// Lesson b14, Good variant: the shop uses the elements that already carry the
// behaviour. A real <button> per product is focusable, Enter and Space activate
// it, and its text is its accessible name. Every quantity input has a <label>,
// "Details" is a real link with an href, the focus outline stays visible, and
// the cart line is an aria-live region so a screen reader hears the count
// change (docs/architecture/lessons-m7-spec.md section b14; docs/architecture/
// lesson-spec.md sections 2, 5 and 11). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

type Product = {
  id: string;
  name: string;
  price: number;
};

const PRODUCTS: Product[] = [
  { id: 'dawn-watch', name: 'Dawn Watch', price: 48 },
  { id: 'trail-mug', name: 'Trail Mug', price: 18 },
];

// Every control uses this class, so keyboard users always see where focus is.
const FOCUS_STYLE = `
.a11y-focus:focus-visible {
  outline: 3px solid #1f5fbf;
  outline-offset: 2px;
}
`;

export function AddToCart() {
  const [quantities, setQuantities] = useState<Record<string, number>>({
    'dawn-watch': 1,
    'trail-mug': 1,
  });
  const [cart, setCart] = useState(0);

  function changeQuantity(id: string, value: string) {
    setQuantities((current) => ({ ...current, [id]: Number(value) || 1 }));
  }

  function addToCart(id: string) {
    setCart((count) => count + (quantities[id] ?? 1));
  }

  return (
    <div>
      <style>{FOCUS_STYLE}</style>
      <h3>Shop with real controls</h3>
      <ul>
        {PRODUCTS.map((product) => (
          <li key={product.id}>
            <h4>{product.name}</h4>
            <p>{`${product.price} credits`}</p>
            <label>
              {`${product.name} quantity`}
              <input
                className="a11y-focus"
                type="number"
                min="1"
                value={quantities[product.id] ?? 1}
                onChange={(event) => changeQuantity(product.id, event.currentTarget.value)}
              />
            </label>
            <button
              className="a11y-focus"
              type="button"
              aria-label={`Add to cart: ${product.name}`}
              onClick={() => addToCart(product.id)}
            >
              Add to cart
            </button>
            <a className="a11y-focus" href="#/field-guide">
              Details
            </a>
          </li>
        ))}
      </ul>
      <p aria-live="polite">{`Cart: ${cart} items`}</p>
      <p>The button, the input and the link work with a mouse and with the keyboard.</p>
    </div>
  );
}
