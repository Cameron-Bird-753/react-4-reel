// Lesson i03, Bad variant 2: a single request that is allowed to fail. The
// catch drops the failure, so one unsuccessful attempt leaves the catalogue
// empty with no message and nothing tries again
// (docs/architecture/lessons-m13-spec.md section i03).
import { useEffect, useRef, useState } from '@lab/react';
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

export function NoRetryNoError() {
  const [products, setProducts] = useState<Product[]>([]);
  const [requests, setRequests] = useState(0);
  // bad: one attempt per mount; the ref also stops StrictMode's development
  // double-run from sending a second request.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    setRequests(1);
    fakeApi(
      PAGE_PATH,
      {
        delayMs: labSettings.get().networkDelayMs + 150,
        failRate: 1,
        random: () => 0,
      },
      FIXTURES,
    )
      .then((page) => {
        setProducts(page.products);
      })
      .catch(() => {
        // bad: the failure is dropped. There is no error message and no retry,
        // so the list stays empty for as long as the page is open.
      });
  }, []);

  return (
    <div>
      <h3>Shop catalogue (no retry, no error)</h3>
      <p>Requests: {requests}</p>
      <section aria-label="Catalogue list">
        <h4>Catalogue</h4>
        {products.length === 0 ? (
          <p>The catalogue is empty.</p>
        ) : (
          <ul>
            {products.map((product) => (
              <li key={product.id}>
                {product.name} (${product.price})
              </li>
            ))}
          </ul>
        )}
      </section>
      <p>
        The one request fails and the catch drops the failure. The list stays empty, no
        line says the load failed, and nothing tries the request again.
      </p>
    </div>
  );
}
