// Lesson b09, Good variant: one owner for the cart. ShopPage owns the
// `cart: CartItem[]` state; Header shows the count from props, ProductRow calls
// onAdd(id), and CartPanel lists the items from props, so every place reads the
// same value (docs/architecture/lessons-m6-spec.md section b09;
// docs/architecture/lesson-spec.md sections 2 and 5). Typed TypeScript: typed
// props, no `any`.
import { useState } from '@lab/react';

type Product = { id: string; name: string; price: number };

// The cart holds the products that were added; one CartItem is one cart line.
type CartItem = Product;

const PRODUCTS: Product[] = [
  { id: 'desk-lamp', name: 'Desk lamp', price: 10 },
  { id: 'notebook', name: 'Notebook', price: 4 },
];

function countText(count: number): string {
  return `${count} item${count === 1 ? '' : 's'}`;
}

type HeaderProps = { count: number };

function Header({ count }: HeaderProps) {
  return (
    <header>
      <p>{`Cart: ${countText(count)}`}</p>
    </header>
  );
}

type ProductRowProps = {
  product: Product;
  onAdd: (id: string) => void;
};

function ProductRow({ product, onAdd }: ProductRowProps) {
  return (
    <li>
      <p>{`${product.name} price: ${product.price.toFixed(2)}`}</p>
      <button type="button" onClick={() => onAdd(product.id)}>
        {`Add ${product.name}`}
      </button>
    </li>
  );
}

type CartPanelProps = { items: CartItem[] };

function CartPanel({ items }: CartPanelProps) {
  return (
    <section>
      <h3>Cart panel</h3>
      <p>{`Cart panel: ${countText(items.length)}`}</p>
      <ul aria-label="Cart items">
        {items.map((item, index) => (
          <li key={`${item.id}-${index}`}>{item.name}</li>
        ))}
      </ul>
    </section>
  );
}

export function ShopPage() {
  // The single owner of the cart: every display below reads this array.
  const [cart, setCart] = useState<CartItem[]>([]);

  function handleAdd(id: string) {
    const product = PRODUCTS.find((candidate) => candidate.id === id);
    if (product) {
      setCart([...cart, product]);
    }
  }

  return (
    <div>
      <h3>One cart, one owner</h3>
      <Header count={cart.length} />
      <h3>Products</h3>
      <ul aria-label="Products">
        {PRODUCTS.map((product) => (
          <ProductRow key={product.id} product={product} onAdd={handleAdd} />
        ))}
      </ul>
      <CartPanel items={cart} />
    </div>
  );
}
