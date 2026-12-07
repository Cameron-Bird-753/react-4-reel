// Lesson r07, Bad variant: a test fixture that passes but tests nothing
// (docs/architecture/lessons-m11-spec.md section r07). The viewer shows the
// three findings in the test, then a mutation toggle breaks the component under
// test while the simulated test result still says the suite passes. The test
// text is a fixture in fixtures.ts, never imported as code. Typed TypeScript:
// typed state, no `any`.
import { useState } from '@lab/react';
import { NOTHING_FINDINGS, NOTHING_TEST_CODE } from './fixtures';

const JAM_PRICE = 4;

export function TestThatTestsNothing() {
  const [items, setItems] = useState<string[]>([]);
  const [mutated, setMutated] = useState(false);

  // The mutation: the count and the total stop following the items, so the
  // component on screen is visibly wrong while the test fixture still passes.
  const shownCount = mutated ? 0 : items.length;
  const total = mutated ? 0 : items.length * JAM_PRICE;

  return (
    <div>
      <h2>A test that tests nothing</h2>
      <p>
        These tests pass. Read what each one actually checks, then break the component
        and run the same tests again: the result does not change.
      </p>

      <section aria-label="Component under test">
        <h3>Component under test</h3>
        <section aria-label="Cart panel">
          <h4>Shop cart</h4>
          <p>
            Cart: {shownCount} {shownCount === 1 ? 'item' : 'items'}
          </p>
          <p role="status">Total: ${total.toFixed(2)}</p>
          <button
            type="button"
            onClick={() => setItems((current) => [...current, 'jam'])}
          >
            Add Jam to cart
          </button>
        </section>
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
