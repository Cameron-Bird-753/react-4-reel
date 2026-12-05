// Lesson i01, Bad variant 1: the parent owns the filter, but ProductList copies
// that prop into its own useState when it mounts. A later filter change reaches
// ShopPage and the page text, and the list keeps showing the mount-time value
// (docs/architecture/lessons-m13-spec.md section i01).
import { useState } from '@lab/react';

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
  // bad: the child copies the prop once, when it mounts. Nothing updates this
  // copy when the parent renders with a new filter.
  const [copiedFilter] = useState<Filter>(filter);
  const products = productsFor(copiedFilter);

  return (
    <section aria-label="Products">
      <h3>Products</h3>
      <p>List filter: {copiedFilter}</p>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <button type="button">{product.name}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ShopPage() {
  const [filter, setFilter] = useState<Filter>('all');

  return (
    <div>
      <h3>Shop</h3>
      <FilterBar filter={filter} onChange={setFilter} />
      <p>Page filter: {filter}</p>
      <ProductList filter={filter} />
    </div>
  );
}
