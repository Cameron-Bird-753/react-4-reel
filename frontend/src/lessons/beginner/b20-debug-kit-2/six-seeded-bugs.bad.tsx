// Lesson b20, Bad variant: the same mini app with six seeded bugs, one per
// earlier lesson (docs/architecture/lessons-m7-spec.md section b20):
//   1. the header clock's interval has no cleanup (b18),
//   2. the search lets the last answer win, even for an older query (b19),
//   3. the product rows are keyed by position, so a note follows the position
//      and not the product (b15),
//   4. "Add to cart" is a <div onClick>, so Tab skips it (b14),
//   5. the header keeps a second cart count that nothing updates (b09),
//   6. "Apply discount" writes the total into the DOM by hand, and the next
//      render writes React's own total again (b11).
// Each bug is marked in the variant highlights; the lesson text hides the
// answers behind a "Bug hunt" list. Bad demos must show the bug without a
// crash, so the direct DOM read checks for null and every demo value has a
// fixed shape. Typed TypeScript: typed props, no `any`.
import { useEffect, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';
import { labSettings } from '../../../lab/settings';

type Product = {
  id: string;
  name: string;
  price: number;
};

type SearchStatus = 'idle' | 'loading' | 'done' | 'error';

// Invented products, never real product names. The starting order is not the
// price order, so "Sort by price" moves the rows.
const STARTING_PRODUCTS: Product[] = [
  { id: 'dawn-watch', name: 'Dawn Watch', price: 48 },
  { id: 'trail-mug', name: 'Trail Mug', price: 18 },
  { id: 'tea-tin', name: 'Tea Tin', price: 12 },
];

const SEARCH_RESULTS: Record<string, string[]> = {
  sho: ['Shoe brush', 'Shoe horn'],
  shoe: ['Running shoe', 'Shoe rack'],
};

const TOTAL_PER_ITEM = 4;

function resultsFor(query: string): string[] {
  return SEARCH_RESULTS[query] ?? [`${query} result one`, `${query} result two`];
}

// The slider adds to every request; "sho" answers after the newer "shoe".
function delayFor(query: string): number {
  return labSettings.get().networkDelayMs + (query === 'sho' ? 600 : 100);
}

function countText(count: number): string {
  return `${count} item${count === 1 ? '' : 's'}`;
}

function Header() {
  // Bug 5: the header owns its own copy of the cart count. Nothing updates
  // this copy, so it stays 0 while the Cart panel counts the adds.
  const [headerCount] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    // Bug 1: no cleanup, so the interval keeps running after unmount, and
    // StrictMode's extra setup in development leaves a second one behind.
    setInterval(() => setSeconds((value) => value + 1), 1000);
  }, []);

  return (
    <header>
      <h3>Mini shop</h3>
      <p>{`Clock: ${seconds} s`}</p>
      <p>{`Header cart: ${countText(headerCount)}`}</p>
    </header>
  );
}

export function SixSeededBugs() {
  const [products, setProducts] = useState<Product[]>(STARTING_PRODUCTS);
  const [cartCount, setCartCount] = useState(0);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [results, setResults] = useState<string[]>([]);

  useEffect(() => {
    const text = query.trim();
    if (text === '') {
      setStatus('idle');
      setResults([]);
      return;
    }

    const path = `/search/${text}`;
    setStatus('loading');
    // Bug 2: no ignore flag and no abort, so every answer writes the results
    // and the slower "sho" answer overwrites the newer "shoe" ones.
    fakeApi(
      path,
      { delayMs: delayFor(text) },
      { [path]: { query: text, items: resultsFor(text) } },
    )
      .then((response) => {
        setResults(response.items);
        setStatus('done');
      })
      .catch(() => {
        setStatus('error');
      });
  }, [query]);

  function sortByPrice() {
    setProducts((current) => [...current].sort((a, b) => a.price - b.price));
  }

  function addToCart() {
    setCartCount((count) => count + 1);
  }

  function applyDiscount() {
    const total = document.getElementById('b20-bad-total');
    if (total === null) {
      return;
    }
    // Bug 6: the discount is written into the DOM by hand. React's last render
    // still says the old total, so the next add writes it back.
    total.textContent = 'Total: 0.00';
  }

  return (
    <div>
      <Header />

      <section>
        <h4>Products</h4>
        <button type="button" onClick={sortByPrice}>
          Sort by price
        </button>
        <ul aria-label="Products">
          {products.map((product, index) => (
            // Bug 3: the key is the row position, so React reuses the DOM row
            // at each position and the note stays there after a sort.
            <li key={index}>
              <p>{`${product.name}: ${product.price} credits`}</p>
              <label>
                {`Note for ${product.name}`}
                <input defaultValue="" />
              </label>
              <div
                // Bug 4: a mouse click adds to the cart, but a div has no
                // button role and no keyboard support, so Tab skips it.
                onClick={addToCart}
                style={{
                  border: '1px solid #888',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  width: 'fit-content',
                }}
              >
                {`Add ${product.name} to cart`}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h4>Search</h4>
        <label>
          Search
          <input value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
        </label>
        {status === 'loading' && <p>Loading…</p>}
        {status === 'error' && <p>Search failed. The request did not complete.</p>}
        {status === 'done' && (
          <>
            <p>{`Results for "${query}"`}</p>
            <ul aria-label="Search results">
              {results.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section>
        <h4>Cart</h4>
        <p>{`Cart panel: ${countText(cartCount)}`}</p>
        <p id="b20-bad-total">{`Total: ${(cartCount * TOTAL_PER_ITEM).toFixed(2)}`}</p>
        <button type="button" onClick={applyDiscount}>
          Apply discount
        </button>
      </section>
    </div>
  );
}
