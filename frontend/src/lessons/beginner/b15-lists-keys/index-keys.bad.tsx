// Lesson b15, Bad variant: the rows are keyed by their position (key={index})
// instead of by the product. React reuses the DOM row at each position, so the
// note typed in one product's row stays at that position when the list is
// sorted or shortened, and appears under a different product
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

export function IndexKeys() {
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
      <h3>Rows keyed by position</h3>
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
        {products.map((product, index) => (
          <li key={index}>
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
        The key is the row position, so a note follows the position and not the
        product name.
      </p>
    </div>
  );
}
