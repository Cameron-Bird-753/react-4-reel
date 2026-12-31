// Lesson b20, Good variant: the beginner capstone mini app with no known bugs
// (docs/architecture/lessons-m7-spec.md section b20; docs/architecture/
// lesson-spec.md sections 2 and 5). A header clock, a product list with notes,
// a search, a cart count and "Add to cart" buttons. Every rule the earlier
// lessons taught is in place: the interval has a cleanup, the search ignores
// answers for older queries, the rows are keyed by product id, the buttons are
// real <button> elements, one state owns the cart count and nothing writes into
// the DOM by hand. Typed TypeScript: typed props, no `any`.
import { useEffect, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';
import { labSettings } from '../../../lab/settings';

type Product = {
  id: string;
  name: string;
  price: number;
  note: string;
};

type SearchStatus = 'idle' | 'loading' | 'done' | 'error';

// Invented products, never real product names. The starting order is not the
// price order, so "Sort by price" moves the rows.
const STARTING_PRODUCTS: Product[] = [
  { id: 'dawn-watch', name: 'Dawn Watch', price: 48, note: '' },
  { id: 'trail-mug', name: 'Trail Mug', price: 18, note: '' },
  { id: 'tea-tin', name: 'Tea Tin', price: 12, note: '' },
];

const SEARCH_RESULTS: Record<string, string[]> = {
  sho: ['Shoe brush', 'Shoe horn'],
  shoe: ['Running shoe', 'Shoe rack'],
};

function resultsFor(query: string): string[] {
  return SEARCH_RESULTS[query] ?? [`${query} result one`, `${query} result two`];
}

// The slow-network slider adds to every request. The extra wait is lopsided:
// "sho" answers later than "shoe", so the race is easy to reproduce.
function delayFor(query: string): number {
  return labSettings.get().networkDelayMs + (query === 'sho' ? 600 : 100);
}

function countText(count: number): string {
  return `${count} item${count === 1 ? '' : 's'}`;
}

export function MiniShop() {
  const [seconds, setSeconds] = useState(0);
  const [products, setProducts] = useState<Product[]>(STARTING_PRODUCTS);
  // One owner of the cart count: the header, the panel and the add buttons all
  // read or update this one state.
  const [cartCount, setCartCount] = useState(0);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [results, setResults] = useState<string[]>([]);

  useEffect(() => {
    const handle = setInterval(() => setSeconds((value) => value + 1), 1000);
    // The cleanup stops the interval, so an unmounted clock stops ticking.
    return () => clearInterval(handle);
  }, []);

  useEffect(() => {
    const text = query.trim();
    if (text === '') {
      setStatus('idle');
      setResults([]);
      return;
    }

    // Each effect run has its own flag; the cleanup raises it, so an answer for
    // an older query cannot overwrite the newer one.
    let ignore = false;
    const path = `/search/${text}`;
    setStatus('loading');
    fakeApi(
      path,
      { delayMs: delayFor(text) },
      { [path]: { query: text, items: resultsFor(text) } },
    )
      .then((response) => {
        if (ignore) {
          return;
        }
        setResults(response.items);
        setStatus('done');
      })
      .catch(() => {
        if (ignore) {
          return;
        }
        setStatus('error');
      });

    return () => {
      ignore = true;
    };
  }, [query]);

  function updateNote(id: string, note: string) {
    setProducts((current) =>
      current.map((product) => (product.id === id ? { ...product, note } : product)),
    );
  }

  function sortByPrice() {
    setProducts((current) => [...current].sort((a, b) => a.price - b.price));
  }

  function addToCart() {
    setCartCount((count) => count + 1);
  }

  return (
    <div>
      <header>
        <h3>Mini shop</h3>
        <p>{`Clock: ${seconds} s`}</p>
        <p>{`Header cart: ${countText(cartCount)}`}</p>
      </header>

      <section>
        <h4>Products</h4>
        <button type="button" onClick={sortByPrice}>
          Sort by price
        </button>
        <ul aria-label="Products">
          {products.map((product) => (
            <li key={product.id}>
              <p>{`${product.name}: ${product.price} credits`}</p>
              <label>
                {`Note for ${product.name}`}
                <input
                  value={product.note}
                  onChange={(event) => updateNote(product.id, event.currentTarget.value)}
                />
              </label>
              <button type="button" onClick={addToCart}>
                {`Add ${product.name} to cart`}
              </button>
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
      </section>
    </div>
  );
}
