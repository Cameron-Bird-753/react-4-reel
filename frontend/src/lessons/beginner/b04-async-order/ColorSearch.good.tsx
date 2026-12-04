// Lesson b04, Good variant: two simulated requests are sent right after each
// other, and every response is tagged with a request id. A response whose id is
// no longer the latest one is ignored, so the late answer to "red" cannot
// overwrite the newer answer to "blue" (docs/architecture/curriculum.md,
// beginner track, no lab; docs/architecture/lesson-spec.md sections 2 and 5).
// Demo files stay plain JavaScript inside a .tsx file: no type annotations,
// interfaces, generics or `as` (owner decision: TypeScript starts at b08).
import { useRef, useState } from '@lab/react';
import { fakeApi } from '../../../lab/services';

// The made-up shop has a small colour search; the fixture is the whole answer
// the fake service returns for one colour.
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

// The labelled "Delays" select. The fixed options make the race easy to
// reproduce; "Random" is what a real network does.
const DELAY_OPTIONS = [
  { value: 'random', label: 'Random' },
  { value: 'first-slower', label: 'First request slower' },
  { value: 'second-slower', label: 'Second request slower' },
];

const START_LOG = 'Click "Pick red, then blue" to send the two requests.';

// An empty answer with the same shape as a fixture, so the results section can
// stay "nothing yet" without a type annotation.
const EMPTY_RESULTS = {
  color: '',
  items: FIXTURES['/colors/red'].items.slice(0, 0),
};

export function ColorSearch() {
  const [delays, setDelays] = useState('random');
  const [picked, setPicked] = useState('none yet');
  const [results, setResults] = useState(EMPTY_RESULTS);
  const [log, setLog] = useState([START_LOG]);
  // The id of the newest request; only its response may write state.
  const latestId = useRef(0);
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
    // The second pick is the latest one, so that is what "You picked" shows.
    setPicked('blue');

    // Each fixed mode gives one request 600 ms and the other 100 ms; Random
    // picks a fresh delay between 100 and 1200 ms for each request.
    const firstSlower = delays === 'first-slower';
    const randomDelay = () => 100 + Math.round(Math.random() * 1100);
    const redDelay = delays === 'random' ? randomDelay() : firstSlower ? 600 : 100;
    const blueDelay = delays === 'random' ? randomDelay() : firstSlower ? 100 : 600;

    const redId = latestId.current + 1;
    latestId.current = redId;
    addLog('sent red');
    const red = (async () => {
      const response = await fakeApi('/colors/red', { delayMs: redDelay }, FIXTURES);
      // Red's id is no longer the latest as soon as blue is sent.
      if (redId !== latestId.current) {
        addLog('arrived red - ignored, not the latest');
        return;
      }
      setResults(response);
      addLog('arrived red');
    })();

    const blueId = latestId.current + 1;
    latestId.current = blueId;
    addLog('sent blue');
    const blue = (async () => {
      const response = await fakeApi('/colors/blue', { delayMs: blueDelay }, FIXTURES);
      if (blueId !== latestId.current) {
        addLog('arrived blue - ignored, not the latest');
        return;
      }
      setResults(response);
      addLog('arrived blue');
    })();

    // Wait for both answers so the demo has no request left when it unmounts.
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
