// Lesson i01, Bad variant 2: ProductList and DetailPane each keep their own
// selectedId, so the list and the detail pane can disagree. After a filter change
// the list resets its copy to the first visible product, while the detail pane
// keeps the old one (docs/architecture/lessons-m13-spec.md section i01).
import { useEffect, useState } from '@lab/react';

type Category = 'kitchen' | 'garden';
type Filter = 'all' | Category;
type Product = { id: string; name: string; category: Category };

const PRODUCTS: Product[] = [
  { id: 'mug', name: 'Mug', category: 'kitchen' },
  { id: 'teapot', name: 'Teapot', category: 'kitchen' },
  { id: 'trowel', name: 'Trowel', category: 'garden' },
  { id: 'gloves', name: 'Gloves', category: 'garden' },
];

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All products' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'garden', label: 'Garden' },
];

function productsFor(filter: Filter): Product[] {
  return filter === 'all'
    ? PRODUCTS
    : PRODUCTS.filter((product) => product.category === filter);
}

function productName(id: string): string {
  return PRODUCTS.find((product) => product.id === id)?.name ?? 'Nothing';
}

function isFilter(value: string): value is Filter {
  return value === 'all' || value === 'kitchen' || value === 'garden';
}

type FilterBarProps = { filter: Filter; onChange: (next: Filter) => void };

function FilterBar({ filter, onChange }: FilterBarProps) {
  return (
    <label>
      Filter
      <select
        value={filter}
        onChange={(event) => {
          const value = event.target.value;
          if (isFilter(value)) {
            onChange(value);
          }
        }}
      >
        {FILTERS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ProductList({ filter }: { filter: Filter }) {
  const products = productsFor(filter);
  // bad: the list keeps its own copy of the selection...
  const [selectedId, setSelectedId] = useState(products[0].id);

  // ...and repairs that copy when the filter changes, instead of reading the
  // one selection the page should own.
  useEffect(() => {
    setSelectedId(productsFor(filter)[0].id);
  }, [filter]);

  return (
    <section aria-label="Products">
      <h3>Products</h3>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <button
              type="button"
              aria-pressed={product.id === selectedId}
              onClick={() => setSelectedId(product.id)}
            >
              {product.name}
            </button>
          </li>
        ))}
      </ul>
      <p>List selection: {productName(selectedId)}</p>
    </section>
  );
}

function DetailPane({ filter }: { filter: Filter }) {
  // bad: a second copy of the selection; it never hears the list's clicks or
  // the list's own reset.
  const [selectedId] = useState(productsFor(filter)[0].id);

  return (
    <section aria-label="Detail">
      <h3>Detail</h3>
      <p>Detail selection: {productName(selectedId)}</p>
    </section>
  );
}

export function ShopPage() {
  const [filter, setFilter] = useState<Filter>('all');

  return (
    <div>
      <h3>Shop</h3>
      <FilterBar filter={filter} onChange={setFilter} />
      <ProductList filter={filter} />
      <DetailPane filter={filter} />
    </div>
  );
}
