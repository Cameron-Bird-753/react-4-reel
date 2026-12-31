// The code lesson r05 reviews and the checklist it reviews with
// (docs/architecture/lessons-m8-spec.md section r05). The two SearchPanel
// samples are fixture text, never imported as code: one is clean, the other
// looks just as tidy but hides five bugs. The checklist is built from the
// Field Guide categories, so each row names the category it belongs to and the
// Bad findings link the matching Field Guide entry.
import { ENTRY_CATEGORIES } from '../../../fieldguide/entries';
import type { EntryCategory } from '../../../fieldguide/entries';

// A generated component that passes every checkpoint: a typed status union,
// an effect that aborts and ignores a late response, stable keys, a real
// button, and loading, error and empty states.
export const CLEAN_SEARCH_PANEL = `import { useEffect, useState } from 'react';
import { searchProducts } from './searchProducts';
import type { Product } from './searchProducts';

type Status = 'idle' | 'loading' | 'error' | 'done';

export function SearchPanel({ onAdd }: { onAdd: (product: Product) => void }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [results, setResults] = useState<Product[]>([]);

  useEffect(() => {
    if (query.trim() === '') {
      setStatus('idle');
      setResults([]);
      return;
    }

    const controller = new AbortController();
    let ignore = false;
    setStatus('loading');

    searchProducts(query, controller.signal)
      .then((data) => {
        if (ignore) {
          return;
        }
        setResults(data);
        setStatus('done');
      })
      .catch((error: unknown) => {
        if (ignore || (error instanceof DOMException && error.name === 'AbortError')) {
          return;
        }
        setResults([]);
        setStatus('error');
      });

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [query]);

  return (
    <section aria-label="Product search">
      <label>
        Search products
        <input
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      </label>

      {status === 'loading' && <p>Loading...</p>}
      {status === 'error' && <p role="alert">Search failed. Try again.</p>}
      {status === 'done' && results.length === 0 && <p>No products match.</p>}

      <ul>
        {results.map((product) => (
          <li key={product.id}>
            <span>{product.name}</span>
            <button type="button" onClick={() => onAdd(product)}>
              Add to cart
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
`;

// The same shape, written with the confidence a generator often has: good
// names and comments, and five bugs hidden under them (no cleanup, unhandled
// old or failed answers, index keys, a div button, an as cast on the API data).
export const WRONG_SEARCH_PANEL = `import { useEffect, useState } from 'react';
import type { Product } from './searchProducts';

// Generated SearchPanel: fetch products for a query and show them in a list.
export function SearchPanel({ onAdd }: { onAdd: (product: Product) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);

  // Fetch the results whenever the query changes.
  useEffect(() => {
    if (query === '') {
      return;
    }

    fetch('/api/products?query=' + encodeURIComponent(query))
      .then((response) => response.json())
      .then((data) => {
        setResults(data as Product[]);
      });
  }, [query]);

  return (
    <section aria-label="Product search">
      <label>
        Search products
        <input
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      </label>

      <ul>
        {results.map((product, index) => (
          <li key={index}>
            <span>{product.name}</span>
            <div className="add-button" onClick={() => onAdd(product)}>
              Add to cart
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
`;

export type ChecklistItem = {
  id: string;
  // The Field Guide category this question comes from.
  category: EntryCategory;
  // The question the reviewer asks of the generated component.
  question: string;
  // The one-line reason the clean SearchPanel passes it.
  goodReason: string;
};

export const REVIEW_CHECKLIST: readonly ChecklistItem[] = [
  {
    id: 'ownership',
    category: 'state',
    question: 'Who owns the query, the results and the callback?',
    goodReason:
      'SearchPanel owns the query and the results with useState, and receives onAdd as a callback; the cart stays with the parent that owns it.',
  },
  {
    id: 'effects',
    category: 'effects',
    question: 'Does the search effect stop what it started?',
    goodReason:
      'The cleanup sets ignore and aborts the request, so the component stops the work it started when the query changes or the panel unmounts.',
  },
  {
    id: 'async',
    category: 'async',
    question: 'Can an old response overwrite a newer one?',
    goodReason:
      'Each effect run has its own ignore flag and AbortController, so a slow answer for an earlier query is dropped instead of replacing the current results.',
  },
  {
    id: 'keys',
    category: 'lists',
    question: 'Is every list row keyed by something stable?',
    goodReason:
      'Each row uses product.id, so a re-sorted or filtered result keeps every row with its product.',
  },
  {
    id: 'a11y',
    category: 'a11y',
    question: 'Can every control be reached and used with the keyboard?',
    goodReason:
      'The search field has a label and Add to cart is a real button, so Tab reaches it and Enter and Space activate it.',
  },
  {
    id: 'types',
    category: 'typescript',
    question: 'Does the code check the data or assert its type?',
    goodReason:
      'The search helper returns Promise<Product[]> and the component handles loading, error and empty results; there is no as or any, so the checker is not overruled.',
  },
  {
    id: 'security',
    category: 'security',
    question: 'Does outside data become HTML, a link address or a secret?',
    goodReason:
      'Product names are text children, no data becomes HTML or a URL, and no key is written in the component.',
  },
];

export type ReviewFinding = {
  id: string;
  category: EntryCategory;
  title: string;
  detail: string;
  // The Field Guide entry that explains this bug.
  entryId: string;
  entryTitle: string;
};

export const BAD_FINDINGS: readonly ReviewFinding[] = [
  {
    id: 'no-cleanup',
    category: 'effects',
    title: 'The search effect never stops its request',
    detail:
      'The effect starts a fetch but returns no cleanup, so the request keeps running after the query changes or the panel unmounts. A late answer still calls setResults and writes results for an old query.',
    entryId: 'late-update-after-unmount',
    entryTitle: 'Update arrives after unmount',
  },
  {
    id: 'stale-or-failed',
    category: 'async',
    title: 'Old, failed and cleared searches are not handled',
    detail:
      'Nothing ties an answer to the current query, so a slow answer for an earlier query can replace newer results. There is no response.ok check and no catch: an error body is stored as products, and a network failure shows no message. Clearing the box returns early and leaves the old results listed.',
    entryId: 'old-results-appear',
    entryTitle: 'Old search results appear',
  },
  {
    id: 'index-keys',
    category: 'lists',
    title: 'The result rows use the array index as the key',
    detail:
      'key={index} identifies a row by its position. After a filter or a different query, React keeps the row it already had at that position, so any state inside a row follows the position instead of the product.',
    entryId: 'typed-text-jumps-row',
    entryTitle: 'Typed text jumps to another row',
  },
  {
    id: 'div-button',
    category: 'a11y',
    title: 'Add to cart is a div with onClick',
    detail:
      'A div has no button role, no tab stop and no Enter or Space handling, so a keyboard user cannot add a product; only a mouse click works.',
    entryId: 'cant-reach-with-tab',
    entryTitle: "Can't reach a button with Tab",
  },
  {
    id: 'as-cast',
    category: 'typescript',
    title: 'The API data is asserted with as Product[]',
    detail:
      'response.json() is untyped and as Product[] only tells the checker to believe the shape. A missing field stays undefined and the component crashes or shows nonsense at runtime.',
    entryId: 'ts-happy-app-crashes',
    entryTitle: 'TypeScript shows no error, but the app shows nonsense or crashes',
  },
];

export function fieldGuideHref(entryId: string): string {
  return '#/field-guide/' + entryId;
}

export function categoryLabel(category: EntryCategory): string {
  return ENTRY_CATEGORIES[category];
}
