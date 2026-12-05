// Lesson i03, Bad variant 1: each part of the page runs its own effect and
// fetches the same catalogue page. Nothing is shared, so the page is requested
// three times, three loading lines appear, and the parts fill in at different
// times (docs/architecture/lessons-m13-spec.md section i03).
import { useCallback, useEffect, useRef, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';
import { labSettings } from '../../../lab/settings';

type Product = { id: string; name: string; price: number };
type CataloguePage = { label: string; products: Product[] };

const PAGE_PATH = '/catalogue/outdoor';
const FIXTURES: Record<string, CataloguePage> = {
  [PAGE_PATH]: {
    label: 'Outdoor',
    products: [
      { id: 'trowel', name: 'Trowel', price: 9 },
      { id: 'gloves', name: 'Gloves', price: 14 },
      { id: 'lantern', name: 'Lantern', price: 22 },
    ],
  },
};

// Each part adds its own extra delay, so the three answers arrive at different
// times - which is what the learner sees on screen.
const EXTRA_DELAYS = [120, 380, 640];

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; page: CataloguePage };

function useOwnFetch(index: number, onRequest: () => void): LoadState {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  // bad: every part owns its own request. The ref only keeps StrictMode's
  // development double-run from sending two requests for one mounted part.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    onRequest();
    fakeApi(
      PAGE_PATH,
      { delayMs: labSettings.get().networkDelayMs + EXTRA_DELAYS[index] },
      FIXTURES,
    )
      .then((page) => {
        setState({ status: 'ready', page });
      })
      .catch(() => {
        setState({ status: 'error' });
      });
  }, [index, onRequest]);

  return state;
}

type ReaderProps = { onRequest: () => void };

function AllProducts({ onRequest }: ReaderProps) {
  const state = useOwnFetch(0, onRequest);
  return (
    <section aria-label="All products">
      <h4>All products</h4>
      {state.status === 'loading' && <p>Loading products…</p>}
      {state.status === 'error' && <p>Products could not be loaded.</p>}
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

function FeaturedStrip({ onRequest }: ReaderProps) {
  const state = useOwnFetch(1, onRequest);
  return (
    <section aria-label="Featured products">
      <h4>Featured</h4>
      {state.status === 'loading' && <p>Loading featured products…</p>}
      {state.status === 'error' && <p>Featured products could not be loaded.</p>}
      {state.status === 'ready' && (
        <p>
          Featured: {state.page.products.slice(0, 2).map((product) => product.name).join(', ')}
        </p>
      )}
    </section>
  );
}

function PriceSummary({ onRequest }: ReaderProps) {
  const state = useOwnFetch(2, onRequest);
  return (
    <section aria-label="Catalogue summary">
      <h4>Summary</h4>
      {state.status === 'loading' && <p>Loading the summary…</p>}
      {state.status === 'error' && <p>The summary could not be loaded.</p>}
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

export function FetchPerComponent() {
  const [requests, setRequests] = useState(0);

  const startRequest = useCallback(() => {
    setRequests((count) => count + 1);
  }, []);

  return (
    <div>
      <h3>Shop catalogue (every part fetches)</h3>
      <p>Requests: {requests}</p>
      <p>
        Each part of this page runs its own effect and calls the service itself, so the
        same catalogue page is requested once per part.
      </p>
      <AllProducts onRequest={startRequest} />
      <FeaturedStrip onRequest={startRequest} />
      <PriceSummary onRequest={startRequest} />
      <p>
        There is no shared cache: nothing lets one part&apos;s answer serve another, so
        three requests leave, three loading lines appear, and the answers arrive at
        different times.
      </p>
    </div>
  );
}
