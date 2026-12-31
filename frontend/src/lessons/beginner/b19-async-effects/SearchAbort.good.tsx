// Lesson b19, Good variant 2: the same search, but the effect cleanup aborts
// the request with an AbortController. The older request rejects with an
// AbortError, which the catch ignores, so its answer never writes state
// (docs/architecture/lessons-m7-spec.md section b19;
// docs/architecture/lesson-spec.md sections 2 and 5). Typed TypeScript:
// typed values, no `any`.
import { useEffect, useRef, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';
import { labSettings } from '../../../lab/settings';

type DelayMode = 'random' | 'first-slower' | 'second-slower';
type Status = 'idle' | 'loading' | 'done' | 'error';

const DELAY_OPTIONS: { value: DelayMode; label: string }[] = [
  { value: 'random', label: 'Random' },
  { value: 'first-slower', label: 'First request slower' },
  { value: 'second-slower', label: 'Second request slower' },
];

const RESULTS: Record<string, string[]> = {
  sho: ['Shoe brush', 'Shoe horn'],
  shoe: ['Running shoe', 'Shoe rack'],
};

function resultsFor(query: string): string[] {
  return RESULTS[query] ?? [`${query} result one`, `${query} result two`];
}

function isDelayMode(value: string): value is DelayMode {
  return DELAY_OPTIONS.some((option) => option.value === value);
}

function delayFor(mode: DelayMode, index: number): number {
  const base = labSettings.get().networkDelayMs;
  if (mode === 'first-slower') {
    return base + (index === 1 ? 600 : 100);
  }
  if (mode === 'second-slower') {
    return base + (index === 1 ? 100 : 600);
  }
  return base + 100 + Math.round(Math.random() * 1100);
}

export function ShopSearch() {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<DelayMode>('random');
  const [fail, setFail] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [items, setItems] = useState<string[]>([]);
  const requestCount = useRef(0);

  useEffect(() => {
    const text = query.trim();
    if (text.length < 3) { // the search starts at three letters
      setStatus('idle');
      setItems([]);
      return;
    }

    // The controller belongs to this effect run. The cleanup aborts it, so
    // the request is stopped as soon as the query changes or the component
    // unmounts.
    const controller = new AbortController();
    const index = requestCount.current + 1;
    requestCount.current = index;
    const path = `/search/${text}`;

    setStatus('loading');
    fakeApi(
      path,
      { delayMs: delayFor(mode, index), failRate: fail ? 1 : 0, signal: controller.signal },
      { [path]: { query: text, items: resultsFor(text) } },
    )
      .then((response) => {
        setItems(response.items);
        setStatus('done');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return; // the cleanup aborted this request; there is nothing to show
        }
        setStatus('error');
      });

    return () => {
      controller.abort();
    };
  }, [query, mode, fail]);

  return (
    <div>
      <h3>Shop search</h3>
      <label>
        Search
        <input value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
      </label>
      <label>
        Delays
        <select
          value={mode}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (isDelayMode(value)) {
              setMode(value);
            }
          }}
        >
          {DELAY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={fail}
          onChange={(event) => setFail(event.currentTarget.checked)}
        />
        Fail the request
      </label>

      {status === 'loading' && <p>Loading…</p>}
      {status === 'error' && <p>Search failed. The request did not complete.</p>}
      {status === 'done' && (
        <>
          <p>{`Results for "${query}"`}</p>
          <ul>
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
