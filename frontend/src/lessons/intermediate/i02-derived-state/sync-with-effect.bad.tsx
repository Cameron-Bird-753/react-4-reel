// Lesson i02, Bad variant 1: the subtotal is kept in state and copied from the
// cart by an effect. The render that changes the cart still shows the old
// total, and the effect schedules a second render just to copy the calculation
// (docs/architecture/lessons-m13-spec.md section i02).
import { useEffect, useState } from '@lab/react';

type Product = { id: string; name: string; price: number };
type CartLine = { product: Product; quantity: number };

const PRODUCTS: Product[] = [
  { id: 'mug', name: 'Mug', price: 12 },
  { id: 'teapot', name: 'Teapot', price: 28 },
  { id: 'trowel', name: 'Trowel', price: 9 },
];

const FREE_SHIPPING_FROM = 40;

const INITIAL_CART: CartLine[] = [{ product: PRODUCTS[0], quantity: 1 }];

// A render that never commits must still be counted, so the counter lives at
// module level and is reset when the demo mounts (lessons-m13-spec section 0).
let staleTotals = 0;
let lastStaleCart: CartLine[] | null = null;

function itemCountOf(cart: CartLine[]): number {
  return cart.reduce((sum, line) => sum + line.quantity, 0);
}

function subtotalOf(cart: CartLine[]): number {
  return cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
}

export function SyncWithEffect() {
  // Reset the module-level counter for this mount.
  useState(() => {
    staleTotals = 0;
    lastStaleCart = null;
    return true;
  });

  const [cart, setCart] = useState<CartLine[]>(INITIAL_CART);
  // bad: the same value the render could calculate is stored in state as well.
  const [total, setTotal] = useState(() => subtotalOf(INITIAL_CART));

  // bad: an effect writes the calculation back into its own copy. The commit
  // that changes the cart already reached the screen with the previous total.
  useEffect(() => {
    setTotal(subtotalOf(cart));
  }, [cart]);

  const correctTotal = subtotalOf(cart);
  // Count each cart once: StrictMode calls the component twice per render.
  if (total !== correctTotal && lastStaleCart !== cart) {
    lastStaleCart = cart;
    staleTotals += 1;
  }
  const freeShipping = total >= FREE_SHIPPING_FROM;

  function add(product: Product) {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (!existing) {
        return [...current, { product, quantity: 1 }];
      }
      return current.map((line) =>
        line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line,
      );
    });
  }

  return (
    <div>
      <h3>Cart totals (an effect keeps a copy)</h3>
      <p>Items (calculated): {itemCountOf(cart)}</p>
      <p>Total (state copy): ${total}</p>
      <p>Free shipping: {freeShipping ? 'yes' : 'no'}</p>
      <p>Old total was on screen: {staleTotals} times</p>
      <section aria-label="Cart">
        <h4>Cart</h4>
        <ul>
          {cart.map((line) => (
            <li key={line.product.id}>
              {line.product.name} x{line.quantity} (${line.product.price} each)
            </li>
          ))}
        </ul>
      </section>
      <p>Add a product:</p>
      <div>
        {PRODUCTS.map((product) => (
          <button key={product.id} type="button" onClick={() => add(product)}>
            Add {product.name.toLowerCase()}
          </button>
        ))}
      </div>
      <p>
        The total is a second copy in state, and an effect fills it in after the commit.
        One change therefore renders twice: first with the old total, then with the
        copied one.
      </p>
    </div>
  );
}
