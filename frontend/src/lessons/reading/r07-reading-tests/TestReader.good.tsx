// Lesson r07, Good variant: a CartPanel and its Testing Library test side by
// side (docs/architecture/lessons-m11-spec.md section r07). Each test line is
// clickable: it outlines the part of the live UI the line acts on or asserts,
// names that part, and says which behaviour the line proves. The CartPanel and
// the test are fixture text in fixtures.ts, never imported as code. Typed
// TypeScript: typed props and state, no `any`, no assertion.
import { useState } from '@lab/react';
import type { CSSProperties } from 'react';
import { CART_TEST_CODE, TEST_MAPPINGS } from './fixtures';
import type { TestMapping } from './fixtures';

type Product = {
  id: string;
  name: string;
  price: number;
};

const PRODUCTS: Product[] = [
  { id: 'jam', name: 'Jam', price: 4 },
  { id: 'bread', name: 'Bread', price: 3 },
];

// The outline a clicked test line leaves on the part it proves.
function outlineStyle(outlined: boolean): CSSProperties | undefined {
  return outlined
    ? { outline: '3px solid #2563eb', outlineOffset: '2px', borderRadius: '4px' }
    : undefined;
}

export function TestReader() {
  const [activeId, setActiveId] = useState(TEST_MAPPINGS[0].id);
  const [items, setItems] = useState<string[]>([]);

  const active: TestMapping =
    TEST_MAPPINGS.find((mapping) => mapping.id === activeId) ?? TEST_MAPPINGS[0];
  const total = items.reduce((sum, id) => {
    const product = PRODUCTS.find((candidate) => candidate.id === id);
    return sum + (product ? product.price : 0);
  }, 0);

  return (
    <div>
      <h2>Read the test beside the component</h2>
      <p>
        The same CartPanel the test checks runs on the left; the test file is on the right.
        Pick a test line and the part of the UI that the line proves is outlined and named.
      </p>

      <section aria-label="CartPanel fixture">
        <h3>CartPanel</h3>
        <section aria-label="Cart panel">
          <h4>Shop cart</h4>
          <ul
            aria-label="Products"
            style={outlineStyle(active.part === 'product-list')}
            data-outlined={active.part === 'product-list' ? 'true' : undefined}
          >
            {PRODUCTS.map((product) => (
              <li key={product.id}>
                <span>
                  {product.name} - ${product.price.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() => setItems((current) => [...current, product.id])}
                  style={outlineStyle(
                    active.part === 'add-jam' && product.id === 'jam',
                  )}
                  data-outlined={
                    active.part === 'add-jam' && product.id === 'jam'
                      ? 'true'
                      : undefined
                  }
                >
                  Add {product.name} to cart
                </button>
              </li>
            ))}
          </ul>
          <p
            style={outlineStyle(active.part === 'cart-count')}
            data-outlined={active.part === 'cart-count' ? 'true' : undefined}
          >
            Cart: {items.length} {items.length === 1 ? 'item' : 'items'}
          </p>
          <p
            role="status"
            style={outlineStyle(active.part === 'total')}
            data-outlined={active.part === 'total' ? 'true' : undefined}
          >
            Total: ${total.toFixed(2)}
          </p>
        </section>
      </section>

      <section aria-label="Test file">
        <h3>The test file</h3>
        <p>Click a test line to see the part of the UI it proves.</p>
        <ol>
          {TEST_MAPPINGS.map((mapping) => (
            <li key={mapping.id}>
              <button
                type="button"
                aria-pressed={mapping.id === activeId}
                onClick={() => setActiveId(mapping.id)}
              >
                {mapping.testName}
              </button>
            </li>
          ))}
        </ol>
        <pre>
          <code>{CART_TEST_CODE}</code>
        </pre>
      </section>

      <section aria-label="Mapped behaviour">
        <h3>What this test line proves</h3>
        <p aria-live="polite">
          <strong>{active.testName}</strong>: {active.proves} Outlined part:{' '}
          {active.partName}.
        </p>
      </section>
    </div>
  );
}
