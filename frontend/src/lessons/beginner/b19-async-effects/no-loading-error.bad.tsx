// Lesson b19, Bad variant 2: the search effect keeps no loading state and no
// error state. While the request runs there is no "loading" line, and when it
// fails the catch does nothing, so the list stays empty and nothing on screen
// says what happened (docs/architecture/lessons-m7-spec.md section b19;
// docs/architecture/lesson-spec.md sections 2 and 5).
import { useEffect, useRef, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';
import { labSettings } from '../../../lab/settings';

type DelayMode = 'random' | 'first-slower' | 'second-slower';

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
  const [items, setItems] = useState<string[]>([]);
  const requestCount = useRef(0);

  useEffect(() => {
    const text = query.trim();
    if (text.length < 3) { // the search starts at three letters
      setItems([]);
      return;
    }

    const index = requestCount.current + 1;
    requestCount.current = index;
    const path = `/search/${text}`;

    // bad: no loading state, no error state; the catch throws the failure away
    fakeApi(
      path,
      { delayMs: delayFor(mode, index), failRate: fail ? 1 : 0 },
      { [path]: { query: text, items: resultsFor(text) } },
    )
      .then((response) => {
        setItems(response.items);
      })
      .catch(() => {});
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

      {items.length > 0 && (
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
