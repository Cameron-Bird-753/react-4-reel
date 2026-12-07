// Lesson r11, Bad variant: an ordinary-looking note filter with four hidden
// render costs (docs/architecture/lessons-m11-spec.md section r11): sorting in
// render on each keystroke, a new context value object, an inline object prop
// to a memo child, and an effect chain that sets state twice. The viewer
// reveals the four costs and the live counters confirm each one. Typed
// TypeScript: typed props and state, no `any`; no `as` or `!`.
import { createContext, memo, useContext, useEffect, useRef, useState } from '@lab/react';

const NOTES: string[] = [
  'Replace the west gate hinge',
  'Count the lantern oil',
  'Repair the watchtower stair',
  'Sort the messenger satchels',
  'Refill the rain barrels',
  'Oil the portcullis chain',
  'Mend the courtyard banner',
  'Inventory the rope store',
  'Sweep the guard room',
  'Sharpen the kitchen knives',
  'Check the well cover',
  'Stack the firewood',
];

type Counter = { calls: number };

type BoardValue = { query: string };

const BoardContext = createContext<BoardValue | null>(null);

function useBoard(): BoardValue {
  const value = useContext(BoardContext);
  if (value === null) {
    throw new Error('BoardContext is missing its provider');
  }
  return value;
}

// Cost 1: the sort runs in render, over a copy of the whole list, on every
// render the board does (one per keystroke plus the effect-chain renders).
function SortedBoard({ query, counter }: { query: string; counter: Counter }) {
  counter.calls += 1;

  const text = query.trim().toLowerCase();
  const sorted = [...NOTES].sort((left, right) => left.localeCompare(right));
  const visible = sorted.filter((note) => note.toLowerCase().includes(text));

  return (
    <section aria-label="Sorted note board">
      <h3>Sorted notes</h3>
      <p>{`Sorted board renders: ${counter.calls}`}</p>
      <p>{`Sorted ${NOTES.length} notes; showing ${visible.length}.`}</p>
      <ul>
        {visible.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
}

// Cost 2: this consumer reads the board context. It is wrapped in memo and gets
// one stable prop (the counter object), so a parent render with a stable
// context value would skip it. It re-renders anyway because the provider builds
// a new value object on every render: the context identity is the only reason
// left, which is what the counter isolates.
const ContextBadge = memo(function ContextBadge({ counter }: { counter: Counter }) {
  counter.calls += 1;
  const { query } = useBoard();

  return <p>{`Context badge renders: ${counter.calls} (query "${query}")`}</p>;
});

// Cost 3: the row is wrapped in memo, but the parent passes a new style object
// on every render, so the shallow compare always sees changed props.
const MemoRow = memo(function MemoRow({
  style,
  counter,
}: {
  style: { color: string };
  counter: Counter;
}) {
  counter.calls += 1;

  return <p style={style}>{`Memo row renders: ${counter.calls}`}</p>;
});

type HiddenCost = {
  id: string;
  title: string;
  where: string;
  why: string;
  counter: string;
};

const HIDDEN_COSTS: HiddenCost[] = [
  {
    id: 'sorting-in-render',
    title: 'Sorting in render on each keystroke',
    where:
      'SortedBoard copies all 12 notes, sorts the copy and filters it while the component renders.',
    why:
      'The sort is render work, so it runs again on every render of the board. A keystroke renders the board, and so does each effect below. SortedBoard is not memoised, so its counter is driven by the parent renders; the counter shows how often the sort repeats, not an isolated cause.',
    counter:
      '"Sorted board renders" climbs on every parent render that re-renders the board, and once more for every extra render the effect chain adds.',
  },
  {
    id: 'new-context-value',
    title: 'A new context value object',
    where:
      'The provider builds the value { query } during its render instead of reading a stable value.',
    why:
      'React compares a context value by identity. A new object literal is a new identity on every render, so every consumer re-renders even when query did not change. ContextBadge is memoised with a stable counter prop, so a stable context value would let memo skip it; only the new value object makes it render.',
    counter:
      '"Context badge renders" climbs on every board render, including one where the text did not change.',
  },
  {
    id: 'inline-object-prop',
    title: 'An inline object prop to a memo child',
    where:
      'MemoRow is wrapped in memo, but the board passes style={{ color: \'#334155\' }} inline.',
    why:
      'memo shallow-compares props by identity. A fresh object literal is a new identity each render, so memo cannot skip the row.',
    counter: '"Memo row renders" climbs on every board render despite the memo wrapper.',
  },
  {
    id: 'effect-chain',
    title: 'An effect chain that sets state',
    where:
      'One effect copies query into lowerQuery and a second effect copies lowerQuery into summary.',
    why:
      'Each setState from an effect schedules another render. The chain adds two renders after the keystroke render, so one keystroke renders the board three times in production.',
    counter: '"Board renders" climbs by three per keystroke (six with StrictMode on).',
  },
];

export function HiddenCosts() {
  const [query, setQuery] = useState('');
  const [lowerQuery, setLowerQuery] = useState('');
  const [summary, setSummary] = useState('all notes');
  const [revealed, setRevealed] = useState(false);

  const boardRenders = useRef(0);
  boardRenders.current += 1;

  const sortedCounter = useRef<Counter>({ calls: 0 });
  const contextCounter = useRef<Counter>({ calls: 0 });
  const memoCounter = useRef<Counter>({ calls: 0 });

  // The hidden effect chain: one state value feeds the next effect.
  useEffect(() => {
    setLowerQuery(query.trim().toLowerCase());
  }, [query]);

  useEffect(() => {
    setSummary(lowerQuery === '' ? 'all notes' : `${lowerQuery} notes`);
  }, [lowerQuery]);

  // A new context value object on every render.
  const contextValue: BoardValue = { query };

  return (
    <div>
      <h2>The four hidden costs</h2>
      <p>
        This filter looks ordinary: an input, a sorted list, a badge and a memoised row.
        Type a character, then reveal the four costs and read the live counters that
        confirm each one.
      </p>

      <label>
        Filter notes
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      </label>

      <p>{`Board renders: ${boardRenders.current}`}</p>
      <p>{`Summary: ${summary}`}</p>

      <BoardContext value={contextValue}>
        <ContextBadge counter={contextCounter.current} />
      </BoardContext>

      <SortedBoard query={query} counter={sortedCounter.current} />
      <MemoRow style={{ color: '#334155' }} counter={memoCounter.current} />

      <button type="button" onClick={() => setRevealed((shown) => !shown)}>
        {revealed ? 'Hide the hidden costs' : 'Reveal the four hidden costs'}
      </button>

      {revealed && (
        <section aria-label="Hidden costs">
          <h3>What the counters confirm</h3>
          <ol>
            {HIDDEN_COSTS.map((cost) => (
              <li key={cost.id}>
                <h4>{cost.title}</h4>
                <p>{cost.where}</p>
                <p>{cost.why}</p>
                <p>{cost.counter}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
