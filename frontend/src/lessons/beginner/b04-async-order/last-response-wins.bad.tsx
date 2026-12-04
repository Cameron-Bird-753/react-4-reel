// Lesson b04, Bad variant: the same two simulated requests, but nothing checks
// which answer belongs to the latest request. The response that arrives last
// writes the results, even when it answers the older pick
// (docs/architecture/lesson-spec.md section 5). Demo files stay plain
// JavaScript inside a .tsx file: no type annotations, interfaces, generics or
// `as`.
import { useRef, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';

// The same made-up colour search fixtures as the Good variant.
const FIXTURES = {
  '/colors/red': {
    color: 'red',
    items: ['Crimson kite', 'Brick lantern', 'Scarlet ribbon'],
  },
  '/colors/blue': {
    color: 'blue',
    items: ['Cobalt kite', 'Ocean lantern', 'Sky ribbon'],
  },
};

const DELAY_OPTIONS = [
  { value: 'random', label: 'Random' },
  { value: 'first-slower', label: 'First request slower' },
  { value: 'second-slower', label: 'Second request slower' },
];

const START_LOG = 'Click "Pick red, then blue" to send the two requests.';

const EMPTY_RESULTS = {
  color: '',
  items: FIXTURES['/colors/red'].items.slice(0, 0),
};

export function ColorSearch() {
  const [delays, setDelays] = useState('random');
  const [picked, setPicked] = useState('none yet');
  const [results, setResults] = useState(EMPTY_RESULTS);
  const [log, setLog] = useState([START_LOG]);
  // When the current pair of requests was sent, for the log times.
  const clickAt = useRef(0);

  function addLog(text = '') {
    const at = Math.round(performance.now() - clickAt.current);
    setLog((lines) => [...lines, `${at} ms: ${text}`]);
  }

  async function pickRedThenBlue() {
    clickAt.current = performance.now();
    setLog([]);
    setResults(EMPTY_RESULTS);
    setPicked('blue');

    const firstSlower = delays === 'first-slower';
    const randomDelay = () => 100 + Math.round(Math.random() * 1100);
    const redDelay = delays === 'random' ? randomDelay() : firstSlower ? 600 : 100;
    const blueDelay = delays === 'random' ? randomDelay() : firstSlower ? 100 : 600;

    addLog('sent red');
    const red = (async () => {
      const response = await fakeApi('/colors/red', { delayMs: redDelay }, FIXTURES);
      // No request id is kept, so every answer calls setResults.
      setResults(response);
      addLog('arrived red');
    })();

    addLog('sent blue');
    const blue = (async () => {
      const response = await fakeApi('/colors/blue', { delayMs: blueDelay }, FIXTURES);
      setResults(response);
      addLog('arrived blue');
    })();

    await Promise.all([red, blue]);
  }

  return (
    <div>
      <h3>Colour search</h3>
      <p>You picked: {picked}</p>
      <label>
        Delays
        <select value={delays} onChange={(event) => setDelays(event.target.value)}>
          {DELAY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <p>
        <button type="button" onClick={pickRedThenBlue}>
          Pick red, then blue
        </button>
      </p>

      <h4>Results</h4>
      {results.color === '' ? (
        <p>No results yet.</p>
      ) : (
        <>
          <p>Results for {results.color}</p>
          <ul>
            {results.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      )}

      <h4>Log</h4>
      <ol>
        {log.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ol>
    </div>
  );
}
