// Lesson b15, Bad variant: the list items have no key at all. React warns in
// the Console that each child in a list needs a unique key, and without an
// identity it falls back to the row position, so a note follows the position
// after a sort like the index-key version
// (docs/architecture/lessons-m7-spec.md section b15; docs/architecture/
// lesson-spec.md sections 5 and 11). Typed TypeScript: typed props, no `any`.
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

export function MissingKey() {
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
      <h3>List without keys</h3>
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
          <li>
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
        No key is set, so React warns in the Console and identifies rows by
        position.
      </p>
    </div>
  );
}
