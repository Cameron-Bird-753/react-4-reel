// Lesson r07, Bad variant: a test fixture that passes but tests nothing
// (docs/architecture/lessons-m11-spec.md section r07). The viewer shows the
// three findings in the test, then a mutation toggle breaks the component under
// test while the simulated test result still says the suite passes. The test
// text is a fixture in fixtures.ts, never imported as code. Typed TypeScript:
// typed state, no `any`.
import { useEffect, useState } from '@lab/react';
import { NOTHING_FINDINGS, NOTHING_TEST_CODE } from './fixtures';

const JAM_PRICE = 4;

type CartPanelProps = {
  onAdd?: () => void;
  mutated?: boolean;
};

// The component under test. The three tests pass against it, mutated or not.
export function CartPanel({ onAdd, mutated = false }: CartPanelProps) {
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // A simulated request: the saved cart arrives a moment after Load cart.
  useEffect(() => {
    if (!loading) {
      return;
    }
    const timer = setTimeout(() => {
      setItems(['jam', 'jam']);
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [loading]);

  // The mutation: the count and the total stop following the items, so the
  // component on screen is visibly wrong while the tests still pass.
  const shownCount = mutated ? 0 : items.length;
  const total = mutated ? 0 : items.length * JAM_PRICE;

  function addJam() {
    setItems((current) => [...current, 'jam']);
    onAdd?.();
  }

  return (
    <section aria-label="Cart panel" data-testid="cart-panel">
      <h4>Shop cart</h4>
      <p>
        Cart: {shownCount} {shownCount === 1 ? 'item' : 'items'}
      </p>
      <p role="status">Total: ${total.toFixed(2)}</p>
      <button type="button" data-testid="add-button" onClick={addJam}>
        Add Jam to cart
      </button>{' '}
      <button type="button" onClick={() => setLoading(true)}>
        Load cart
      </button>
    </section>
  );
}

export function TestThatTestsNothing() {
  const [mutated, setMutated] = useState(false);

  return (
    <div>
      <h2>A test that tests nothing</h2>
      <p>
        These tests pass. Read what each one actually checks, then break the component
        and run the same tests again: the result does not change.
      </p>

      <section aria-label="Component under test">
        <h3>Component under test</h3>
        <CartPanel mutated={mutated} />
        {mutated && (
          <p className="copy-fallback">
            The component is broken: adding a product no longer changes the count or the
            total.
          </p>
        )}
      </section>

      <section aria-label="Test file">
        <h3>The test file</h3>
        <pre>
          <code>{NOTHING_TEST_CODE}</code>
        </pre>
      </section>

      <section aria-label="Test run">
        <h3>The test run</h3>
        <p>3 tests passed, 0 failed.</p>
        <button type="button" onClick={() => setMutated((current) => !current)}>
          {mutated ? 'Restore the component' : 'Break the component (mutation)'}
        </button>
        {mutated && (
          <p role="status">
            The component is broken, and the suite still passes: 3 tests passed, 0 failed.
          </p>
        )}
      </section>

      <section aria-label="Findings">
        <h3>Three findings</h3>
        <ol>
          {NOTHING_FINDINGS.map((finding) => (
            <li key={finding.id}>
              <h4>{finding.title}</h4>
              <p>{finding.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
