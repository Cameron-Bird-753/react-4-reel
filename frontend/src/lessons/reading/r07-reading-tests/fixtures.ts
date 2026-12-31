// Fixture code lesson r07 reads: a small CartPanel and the Testing Library
// test that checks it (docs/architecture/lessons-m11-spec.md section r07). Both
// are strings, never imported as code: the demo renders its own CartPanel and
// shows this text beside it. The mapping names the part of the UI each test
// line proves, and the Bad fixture lists the three ways a test can pass while
// proving nothing.

export const CART_PANEL_CODE = `import { useState } from 'react';

const PRODUCTS = [
  { id: 'jam', name: 'Jam', price: 4 },
  { id: 'bread', name: 'Bread', price: 3 },
];

export function CartPanel() {
  const [items, setItems] = useState([]);

  const total = items.reduce((sum, id) => {
    const product = PRODUCTS.find((candidate) => candidate.id === id);
    return sum + (product ? product.price : 0);
  }, 0);

  return (
    <section aria-label="Cart panel">
      <h3>Shop cart</h3>
      <ul aria-label="Products">
        {PRODUCTS.map((product) => (
          <li key={product.id}>
            <span>{product.name} - \${product.price.toFixed(2)}</span>
            <button
              type="button"
              onClick={() => setItems((current) => [...current, product.id])}
            >
              Add {product.name} to cart
            </button>
          </li>
        ))}
      </ul>
      <p>Cart: {items.length} {items.length === 1 ? 'item' : 'items'}</p>
      <p role="status">Total: \${total.toFixed(2)}</p>
    </section>
  );
}
`;

export const CART_TEST_CODE = `import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { CartPanel } from './CartPanel';

afterEach(cleanup);

it('gets the product list by its accessible role', () => {
  render(<CartPanel />);
  expect(screen.getByRole('list', { name: 'Products' })).toBeVisible();
});

it('starts with an empty cart the user can read', () => {
  render(<CartPanel />);
  expect(screen.getByText('Cart: 0 items')).toBeVisible();
});

it('adds a product the way a user does', () => {
  render(<CartPanel />);
  fireEvent.click(screen.getByRole('button', { name: 'Add Jam to cart' }));
  expect(screen.getByText('Cart: 1 item')).toBeVisible();
});

it('checks the total the user reads', () => {
  render(<CartPanel />);
  const products = screen.getByRole('list', { name: 'Products' });
  fireEvent.click(within(products).getByRole('button', { name: 'Add Jam to cart' }));
  expect(screen.getByRole('status')).toHaveTextContent('Total: $4.00');
});
`;

// The parts of the live CartPanel a test line can point at.
export type CartPart = 'product-list' | 'cart-count' | 'add-jam' | 'total';

export type TestMapping = {
  id: string;
  // The name of the test case in CART_TEST_CODE.
  testName: string;
  // The part of the UI that carries the behaviour.
  part: CartPart;
  // How the part is named on screen when it is outlined.
  partName: string;
  // The behaviour the test proves, in one plain sentence.
  proves: string;
};

export const TEST_MAPPINGS: readonly TestMapping[] = [
  {
    id: 'role',
    testName: 'gets the product list by its accessible role',
    part: 'product-list',
    partName: "the product list (role=list, name 'Products')",
    proves:
      'The test finds the list by the role and name a screen reader uses, not by a CSS class or a test id.',
  },
  {
    id: 'empty',
    testName: 'starts with an empty cart the user can read',
    part: 'cart-count',
    partName: 'the cart count text',
    proves:
      'The assertion reads the same text the user reads before any click, so a wrong count is visible.',
  },
  {
    id: 'user',
    testName: 'adds a product the way a user does',
    part: 'add-jam',
    partName: "the 'Add Jam to cart' button (role=button, name from its text)",
    proves:
      'The test clicks the control the user clicks; it does not call the component function or change state directly.',
  },
  {
    id: 'total',
    testName: 'checks the total the user reads',
    part: 'total',
    partName: 'the total status line (role=status)',
    proves:
      'The assertion checks the result the user sees after the click, not an internal value or a mock.',
  },
];

// The test fixture of the Bad variant: three tests that pass without checking
// what the user sees.
export const NOTHING_TEST_CODE = `import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { CartPanel } from './CartPanel';

afterEach(cleanup);

it('calls the add handler', () => {
  const onAdd = vi.fn();
  render(<CartPanel onAdd={onAdd} />);
  fireEvent.click(screen.getByTestId('add-button'));
  expect(onAdd).toHaveBeenCalled();
});

it('renders the cart panel', () => {
  render(<CartPanel />);
  expect(screen.getByTestId('cart-panel')).toBeInTheDocument();
});

it('shows the total after loading', () => {
  render(<CartPanel />);
  // Load cart fetches the saved cart, which arrives a moment later.
  fireEvent.click(screen.getByRole('button', { name: 'Load cart' }));
  expect(screen.getByText('Total: $0.00')).toBeDefined();
});
`;

export type TestFinding = {
  id: string;
  title: string;
  detail: string;
};

export const NOTHING_FINDINGS: readonly TestFinding[] = [
  {
    id: 'mock',
    title: 'It asserts on a mock it set itself',
    detail:
      'The first test creates onAdd with vi.fn(), clicks, and checks only that the mock was called. The mock is a copy the test wrote, so the assertion is true even when the cart on screen never changes.',
  },
  {
    id: 'testid',
    title: 'getByTestId finds an element that always exists',
    detail:
      'The second test asks for cart-panel by a test id. That element is rendered on every render, broken or not, so the assertion cannot tell a working cart from a broken one. It never checks a role, a name or the text a user reads.',
  },
  {
    id: 'await',
    title: 'No await on an async result',
    detail:
      'The third test clicks "Load cart", which brings the saved cart a moment later, and immediately expects the empty total that is already on screen. It passes before the load arrives, so it cannot fail when the load is wrong. In the demo, click Load cart and watch the total change after the test would already have finished.',
  },
];
