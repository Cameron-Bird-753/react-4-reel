// Lesson b08, Bad variant: the card writes straight into the product object it
// received as a prop. The parent never hears about the change, so its cart
// total keeps the old value; the card only shows the new price when an
// unrelated state change re-renders the parent
// (docs/architecture/lessons-m6-spec.md section b08;
// docs/architecture/lesson-spec.md sections 5 and 11). Typed TypeScript: typed
// props, no `any`.
import { useState } from '@lab/react';

type Product = { id: string; name: string; price: number };

type ProductCardProps = {
  product: Product;
};

function formatPrice(price: number): string {
  return price.toFixed(2);
}

function ProductCard({ product }: ProductCardProps) {
  return (
    <li>
      <p>{`${product.name} price: ${formatPrice(product.price)}`}</p>
      <button
        type="button"
        onClick={() => {
          // The bug: the child rewrites a prop object the parent owns. No event
          // goes up, so the owner never updates its cart total.
          product.price = product.price * 0.9;
        }}
      >
        {`Apply 10% discount to ${product.name}`}
      </button>
    </li>
  );
}

export function MutatesProp() {
  // A fresh product object per mount, so every demo session starts at 10.00.
  const [products] = useState<Product[]>(() => [
    { id: 'desk-lamp', name: 'Desk lamp', price: 10 },
  ]);
  const [cartTotal] = useState(() => products.reduce((sum, product) => sum + product.price, 0));
  // The unrelated state: changing it re-renders the parent for its own reason.
  const [showNote, setShowNote] = useState(false);

  return (
    <div>
      <h3>A card that writes on its prop</h3>
      <ul aria-label="Products">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
      <p>{`Cart total: ${formatPrice(cartTotal)}`}</p>
      <button type="button" onClick={() => setShowNote(!showNote)}>
        Show delivery note
      </button>
      {showNote ? <p>Delivery on Friday.</p> : null}
    </div>
  );
}
