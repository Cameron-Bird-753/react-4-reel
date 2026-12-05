// Lesson i01, Good variant: one ShopPage owns the filter and the selected
// product, and FilterBar, ProductList and DetailPane only receive them as props
// (docs/architecture/lessons-m13-spec.md section i01). Selecting in the list and
// changing the filter stay in step because there is a single source of truth.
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
    <div>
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
      <p>Filter: {filter}</p>
    </div>
  );
}

type ProductListProps = {
  products: Product[];
  selectedId: string;
  onSelect: (id: string) => void;
};

function ProductList({ products, selectedId, onSelect }: ProductListProps) {
  return (
    <section aria-label="Products">
      <h3>Products</h3>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <button
              type="button"
              aria-pressed={product.id === selectedId}
              onClick={() => onSelect(product.id)}
            >
              {product.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DetailPane({ selectedId }: { selectedId: string }) {
  const product = PRODUCTS.find((candidate) => candidate.id === selectedId);
  return (
    <section aria-label="Detail">
      <h3>Detail</h3>
      {product ? (
        <p>
          {product.name} ({product.category})
        </p>
      ) : (
        <p>Nothing selected</p>
      )}
    </section>
  );
}

export function FilterAndList() {
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState('mug');
  const visible = productsFor(filter);

  // The owner keeps the selection valid for the new filter; the children never
  // copy it into state of their own.
  function changeFilter(next: Filter) {
    setFilter(next);
    const nextVisible = productsFor(next);
    setSelectedId((current) =>
      nextVisible.some((product) => product.id === current)
        ? current
        : nextVisible[0]?.id ?? '',
    );
  }

  return (
    <div>
      <h3>Shop</h3>
      <FilterBar filter={filter} onChange={changeFilter} />
      <ProductList products={visible} selectedId={selectedId} onSelect={setSelectedId} />
      <DetailPane selectedId={selectedId} />
      <section aria-label="Who owns what">
        <h3>Who owns what</h3>
        <ul>
          <li>filter: ShopPage owns it; FilterBar only reports the new value.</li>
          <li>selectedId: ShopPage owns it; ProductList and DetailPane read it through props.</li>
          <li>visible products: calculated from filter on every render, never stored.</li>
        </ul>
      </section>
    </div>
  );
}
