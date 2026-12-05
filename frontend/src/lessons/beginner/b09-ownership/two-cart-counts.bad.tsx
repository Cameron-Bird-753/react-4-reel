// Lesson b09, Bad variant: Header and CartPanel each keep their own useState
// count. Adding from the product rows updates only CartPanel, so the header
// says 0 while the panel says 2 (docs/architecture/lessons-m6-spec.md section
// b09; docs/architecture/lesson-spec.md sections 5 and 11). The two hooks are
// visible in the State & leaks panel. Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

type Product = { id: string; name: string; price: number };

const PRODUCTS: Product[] = [
  { id: 'desk-lamp', name: 'Desk lamp', price: 10 },
  { id: 'notebook', name: 'Notebook', price: 4 },
];

function countText(count: number): string {
  return `${count} item${count === 1 ? '' : 's'}`;
}

function Header() {
  // The bug: the header owns a second count that nothing ever updates.
  const [count] = useState(0);

  return (
    <header>
      <p>{`Header: ${countText(count)}`}</p>
    </header>
  );
}

type ProductRowProps = {
  product: Product;
  onAdd: () => void;
};

function ProductRow({ product, onAdd }: ProductRowProps) {
  return (
    <li>
      <p>{`${product.name} price: ${product.price.toFixed(2)}`}</p>
      <button type="button" onClick={onAdd}>
        {`Add ${product.name}`}
      </button>
    </li>
  );
}

function CartPanel() {
  // The other copy: only this count hears about the adds.
  const [count, setCount] = useState(0);

  function handleAdd() {
    setCount((current) => current + 1);
  }

  return (
    <section>
      <h3>Cart panel</h3>
      <p>{`Cart panel: ${countText(count)}`}</p>
      <ul aria-label="Products">
        {PRODUCTS.map((product) => (
          <ProductRow key={product.id} product={product} onAdd={handleAdd} />
        ))}
      </ul>
    </section>
  );
}

export function TwoCartCounts() {
  return (
    <div>
      <h3>Two cart counts</h3>
      <Header />
      <CartPanel />
    </div>
  );
}
