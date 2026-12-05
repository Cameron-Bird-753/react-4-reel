// Lesson i02, Good variant: the item count, subtotal and free-shipping flag are
// calculated during render from the cart, so one change means one render. The
// only value cached with useMemo is a deliberately heavy sort, which is about
// cost, not correctness (docs/architecture/lessons-m13-spec.md section i02).
import { useMemo, useState } from '@lab/react';

type Product = { id: string; name: string; price: number };
type CartLine = { product: Product; quantity: number };

const PRODUCTS: Product[] = [
  { id: 'mug', name: 'Mug', price: 12 },
  { id: 'teapot', name: 'Teapot', price: 28 },
  { id: 'trowel', name: 'Trowel', price: 9 },
];

const FREE_SHIPPING_FROM = 40;

const INITIAL_CART: CartLine[] = [{ product: PRODUCTS[0], quantity: 1 }];

function itemCountOf(cart: CartLine[]): number {
  return cart.reduce((sum, line) => sum + line.quantity, 0);
}

function subtotalOf(cart: CartLine[]): number {
  return cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
}

export function CartTotals() {
  const [cart, setCart] = useState<CartLine[]>(INITIAL_CART);

  // Derived during render: no state holds a second copy of these values.
  const itemCount = itemCountOf(cart);
  const subtotal = subtotalOf(cart);
  const freeShipping = subtotal >= FREE_SHIPPING_FROM;
  const missing = FREE_SHIPPING_FROM - subtotal;

  // Deliberately heavy: sorting a copy on every cart change would be wasted
  // work on renders that do not touch the cart. useMemo caches this one value;
  // the totals above never need it.
  const sortedLines = useMemo(
    () => [...cart].sort((a, b) => a.product.name.localeCompare(b.product.name)),
    [cart],
  );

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
      <h3>Cart totals</h3>
      <p>Items: {itemCount}</p>
      <p>Subtotal: ${subtotal}</p>
      <p>
        Free shipping: {freeShipping ? 'yes' : `no, $${missing} to go`}
      </p>
      <section aria-label="Cart">
        <h4>Cart</h4>
        <ul>
          {sortedLines.map((line) => (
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
        Items, subtotal and free shipping are calculated during render from the cart;
        no state keeps a second copy. The sorted list is the only useMemo, because
        sorting is the one deliberately heavy step.
      </p>
    </div>
  );
}
