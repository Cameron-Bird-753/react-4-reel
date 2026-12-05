// Lesson i03, Good variant: one small cache module serves three parts of the
// page. The cache is keyed by request path, so a second reader that asks for
// the same page joins the request already in flight instead of starting a new
// one; a failed attempt is retried with a growing wait. Loading, error and
// data are separate states (docs/architecture/lessons-m13-spec.md section i03).
import { useCallback, useEffect, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';
import { labSettings } from '../../../lab/settings';

type Product = { id: string; name: string; price: number };
type CataloguePage = { label: string; products: Product[] };

const PAGE_PATH = '/catalogue/outdoor';
const PAGE: CataloguePage = {
  label: 'Outdoor',
  products: [
    { id: 'trowel', name: 'Trowel', price: 9 },
    { id: 'gloves', name: 'Gloves', price: 14 },
    { id: 'lantern', name: 'Lantern', price: 22 },
  ],
};
const FIXTURES: Record<string, CataloguePage> = { [PAGE_PATH]: PAGE };

const MAX_ATTEMPTS = 3;
const RETRY_BASE_MS = 120;

type LoadMode = 'ok' | 'fail-once' | 'fail-always';

const LOAD_OPTIONS: { value: LoadMode; label: string }[] = [
  { value: 'ok', label: 'Succeeds' },
  { value: 'fail-once', label: 'Fails once, then retries' },
  { value: 'fail-always', label: 'Fails every time' },
];

type CacheEntry = { promise: Promise<CataloguePage> };

// The cache module: request path -> the one promise in flight for that path.
// It lives at module level so the three readers share it; it is cleared when
// the demo mounts and when the learner picks a different load.
const cache = new Map<string, CacheEntry>();

function resetCatalogueCache(): void {
  cache.clear();
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// fakeApi rejects when random() < failRate, so a fixed sequence of random
// values makes the retry deterministic: fail the first attempt only, or every
// attempt.
function randomFor(mode: LoadMode, attempt: number): () => number {
  return () => {
    if (mode === 'fail-always') {
      return 0;
    }
    if (mode === 'fail-once' && attempt === 1) {
      return 0;
    }
    return 1;
  };
}

async function fetchPage(
  path: string,
  mode: LoadMode,
  onRequest: () => void,
): Promise<CataloguePage> {
  let lastError = new Error(`Request failed: ${path}`);
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    onRequest();
    try {
      return await fakeApi(
        path,
        {
          delayMs: labSettings.get().networkDelayMs + 100,
          failRate: mode === 'ok' ? 0 : 1,
          random: randomFor(mode, attempt),
        },
        FIXTURES,
      );
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < MAX_ATTEMPTS) {
        // Backoff: each retry waits twice as long as the one before it.
        await wait(RETRY_BASE_MS * 2 ** (attempt - 1));
      }
    }
  }
  throw lastError;
}

function loadPage(path: string, mode: LoadMode, onRequest: () => void): Promise<CataloguePage> {
  const cached = cache.get(path);
  if (cached) {
    // Deduplication: a reader that asks while a request is pending joins it.
    return cached.promise;
  }
  const promise = fetchPage(path, mode, onRequest);
  cache.set(path, { promise });
  promise.catch(() => {
    // Drop a failed entry, but only if no newer load has replaced it.
    if (cache.get(path)?.promise === promise) {
      cache.delete(path);
    }
  });
  return promise;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; page: CataloguePage };

function useCatalogue(mode: LoadMode, onRequest: () => void): LoadState {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    let ignore = false;
    setState({ status: 'loading' });
    loadPage(PAGE_PATH, mode, onRequest)
      .then((page) => {
        if (!ignore) {
          setState({ status: 'ready', page });
        }
      })
      .catch((error: unknown) => {
        if (!ignore) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : String(error),
          });
        }
      });
    return () => {
      ignore = true;
    };
  }, [mode, onRequest]);

  return state;
}

type ReaderProps = { mode: LoadMode; onRequest: () => void };

function CatalogueList({ mode, onRequest }: ReaderProps) {
  const state = useCatalogue(mode, onRequest);
  return (
    <section aria-label="Catalogue list">
      <h4>Catalogue</h4>
      {state.status === 'loading' && <p>Loading catalogue…</p>}
      {state.status === 'error' && <p>Could not load the catalogue: {state.message}</p>}
      {state.status === 'ready' && (
        <ul>
          {state.page.products.map((product) => (
            <li key={product.id}>
              {product.name} (${product.price})
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FeaturedStrip({ mode, onRequest }: ReaderProps) {
  const state = useCatalogue(mode, onRequest);
  return (
    <section aria-label="Featured products">
      <h4>Featured</h4>
      {state.status === 'loading' && <p>Loading featured products…</p>}
      {state.status === 'error' && <p>Featured products are not available.</p>}
      {state.status === 'ready' && (
        <p>
          Featured: {state.page.products.slice(0, 2).map((product) => product.name).join(', ')}
        </p>
      )}
    </section>
  );
}

function PriceSummary({ mode, onRequest }: ReaderProps) {
  const state = useCatalogue(mode, onRequest);
  return (
    <section aria-label="Catalogue summary">
      <h4>Summary</h4>
      {state.status === 'loading' && <p>Loading the summary…</p>}
      {state.status === 'error' && <p>The summary is not available.</p>}
      {state.status === 'ready' && (
        <p>
          {`${state.page.products.length} products, $${state.page.products.reduce(
            (sum, product) => sum + product.price,
            0,
          )} in total`}
        </p>
      )}
    </section>
  );
}

export function Catalogue() {
  const [mode, setMode] = useState<LoadMode>('ok');
  const [requests, setRequests] = useState(0);

  // Reset the shared cache for this mount: a module-level value is reset when
  // the demo mounts (lessons-m13-spec section 0).
  useState(() => {
    resetCatalogueCache();
    return true;
  });

  const startRequest = useCallback(() => {
    setRequests((count) => count + 1);
  }, []);

  function changeMode(value: string) {
    const option = LOAD_OPTIONS.find((candidate) => candidate.value === value);
    if (!option) {
      return;
    }
    // A different load must not read the previous request from the cache.
    resetCatalogueCache();
    setRequests(0);
    setMode(option.value);
  }

  return (
    <div>
      <h3>Shop catalogue</h3>
      <p>Requests: {requests}</p>
      <label>
        Next load
        <select value={mode} onChange={(event) => changeMode(event.currentTarget.value)}>
          {LOAD_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <p>
        Three parts of the page ask for the same catalogue page. They share one cache
        entry, so one request serves all three, and a failed attempt is retried after a
        growing wait.
      </p>
      <CatalogueList mode={mode} onRequest={startRequest} />
      <FeaturedStrip mode={mode} onRequest={startRequest} />
      <PriceSummary mode={mode} onRequest={startRequest} />
      <p>
        The cache is keyed by the request path: while a request is pending, a second
        reader joins it instead of sending another. Each retry waits longer than the one
        before it, and a load that keeps failing ends in an error state.
      </p>
    </div>
  );
}
