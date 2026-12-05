// Lesson b15, Good variant: a shop product list whose rows are identified by
// the product id. Each row has a product name, its price and an uncontrolled
// "note" input. "Sort by price", "Delete first" and "Add product" change the
// array, and because key={product.id} names the row by the product, each note
// stays with its own product through every change
// (docs/architecture/lessons-m7-spec.md section b15; docs/architecture/
// lesson-spec.md sections 2 and 5). Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

type Product = {
  id: string;
  name: string;
  price: number;
};

const STARTING_PRODUCTS: Product[] = [
  { id: 'dawn-watch', name: 'Dawn Watch', price: 48 },
  { id: 'trail-mug', name: 'Trail Mug', price: 18 },
  { id: 'tea-tin', name: 'Tea Tin', price: 12 },
];

export function ProductNotes() {
  const [products, setProducts] = useState<Product[]>(STARTING_PRODUCTS);
  const [nextNumber, setNextNumber] = useState(STARTING_PRODUCTS.length + 1);

  function sortByPrice() {
    setProducts((current) => [...current].sort((a, b) => a.price - b.price));
  }

  function deleteFirst() {
    setProducts((current) => current.slice(1));
  }

  function addProduct() {
    setProducts((current) => [
      ...current,
      {
        id: `extra-${nextNumber}`,
        name: `Extra Product ${nextNumber}`,
        price: 30,
      },
    ]);
    setNextNumber((number) => number + 1);
  }

  return (
    <div>
      <h3>Notes keyed by product</h3>
      <div>
        <button type="button" onClick={sortByPrice}>
          Sort by price
        </button>
        <button type="button" onClick={deleteFirst}>
          Delete first
        </button>
        <button type="button" onClick={addProduct}>
          Add product
        </button>
      </div>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <h4>{product.name}</h4>
            <p>{`${product.price} credits`}</p>
            <label>
              {`Note for ${product.name}`}
              <input defaultValue="" />
            </label>
          </li>
        ))}
      </ul>
      <p>
        Each note stays with its product because the key is the product id, not
        the row position.
      </p>
    </div>
  );
}
