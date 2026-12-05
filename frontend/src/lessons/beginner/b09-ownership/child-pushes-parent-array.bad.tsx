// Lesson b09, Bad variant: ProductRow gets the parent's `items` array and
// pushes into it. The array changes but no setState runs, so nothing re-renders
// and the count stays old until an unrelated state change re-renders the parent
// (docs/architecture/lessons-m6-spec.md section b09; docs/architecture/
// lesson-spec.md sections 5 and 11). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

type Product = { id: string; name: string; price: number };

const PRODUCTS: Product[] = [
  { id: 'desk-lamp', name: 'Desk lamp', price: 10 },
  { id: 'notebook', name: 'Notebook', price: 4 },
];

function countText(count: number): string {
  return `${count} item${count === 1 ? '' : 's'}`;
}

type ProductRowProps = {
  product: Product;
  items: Product[];
};

function ProductRow({ product, items }: ProductRowProps) {
  return (
    <li>
      <p>{`${product.name} price: ${product.price.toFixed(2)}`}</p>
      <button
        type="button"
        onClick={() => {
          // The bug: the child changes the parent's array without telling it,
          // so React never schedules a render.
          items.push(product);
        }}
      >
        {`Add ${product.name}`}
      </button>
    </li>
  );
}

export function ChildPushesParentArray() {
  // The parent still believes it is the only writer of this array.
  const [items] = useState<Product[]>([]);
  // An unrelated state: changing it re-renders the parent for its own reason.
  const [showNote, setShowNote] = useState(false);

  return (
    <div>
      <h3>A child pushes into the parent's array</h3>
      <p>{`Cart: ${countText(items.length)}`}</p>
      <ul aria-label="Products">
        {PRODUCTS.map((product) => (
          <ProductRow key={product.id} product={product} items={items} />
        ))}
      </ul>
      <button type="button" onClick={() => setShowNote(!showNote)}>
        Show delivery note
      </button>
      {showNote ? <p>Delivery on Friday.</p> : null}
    </div>
  );
}
