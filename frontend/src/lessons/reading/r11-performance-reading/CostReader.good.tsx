// Lesson r11, Good variant: a component fixture annotated with where render
// cost comes from, plus a live counter of the same component
// (docs/architecture/lessons-m11-spec.md section r11). The learner reads the
// five cost sources, sets an estimate of renders per keystroke, types, and
// checks the estimate against the counter. Typed TypeScript: typed props and
// state, no `any`; no `as` or `!`.
// Track note: reading lessons normally keep the code being read as strings in
// fixtures.ts. Section r11 asks for a live counter of the same component, so
// the fixture runs as the demo instead and the worksheet above it is the
// reading part.
import { memo, useEffect, useRef, useState } from '@lab/react';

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

export type CostSource = {
  id: string;
  title: string;
  detail: string;
};

// The five places a reader looks for render cost. Only the first two cost
// anything here: the last three are listed so the reader checks them too.
export const COST_SOURCES: CostSource[] = [
  {
    id: 'list-size',
    title: 'List size',
    detail:
      'The fixture holds 12 notes and filters all of them on every render, so a longer list makes the same render more expensive.',
  },
  {
    id: 'work-in-render',
    title: 'Work in render',
    detail:
      'The filter runs while the component renders, not in an event handler or an effect, so every render repeats it.',
  },
  {
    id: 'props-identity',
    title: 'Props identity',
    detail:
      'The note list gets one string prop and one stable counter object; the note strings come from module data, so their identity does not change per render.',
  },
  {
    id: 'context-value',
    title: 'Context value',
    detail:
      'The text travels as a prop. No context value is rebuilt during render, so no extra consumer re-renders.',
  },
  {
    id: 'effects-set-state',
    title: 'Effects that set state',
    detail:
      'No effect copies the text into another state value, so one keystroke leads to one render instead of a chain.',
  },
];

export type RenderStats = {
  // Render calls so far, counted in the component body.
  calls: number;
  // Calls at the first keystroke, so earlier renders do not count as typing.
  baseCalls: number;
  // Calls one render makes: 1 normally, 2 under StrictMode's dev double render.
  callsPerRender: number;
};

type NoteListProps = {
  query: string;
  stats: RenderStats;
};

const NoteList = memo(function NoteList({ query, stats }: NoteListProps) {
  stats.calls += 1;

  useEffect(() => {
    // The first commit shows how many calls one render makes. StrictMode calls
    // a component twice per render in development, so the check divides by it.
    stats.callsPerRender = Math.max(1, stats.calls);
  }, [stats]);

  const text = query.trim().toLowerCase();
  const visible = NOTES.filter((note) => note.toLowerCase().includes(text));

  return (
    <section aria-label="Live note list">
      <h3>Notes</h3>
      <p>{`Note list renders: ${stats.calls}`}</p>
      <p>{`Showing ${visible.length} of ${NOTES.length} notes.`}</p>
      <ul>
        {visible.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
});

export function CostReader() {
  const [query, setQuery] = useState('');
  const [keystrokes, setKeystrokes] = useState(0);
  const [estimate, setEstimate] = useState(1);
  const [result, setResult] = useState<number | 'none' | null>(null);
  const statsRef = useRef<RenderStats>({
    calls: 0,
    baseCalls: 0,
    callsPerRender: 1,
  });

  function handleQuery(next: string) {
    if (keystrokes === 0) {
      statsRef.current.baseCalls = statsRef.current.calls;
    }
    setKeystrokes((count) => count + 1);
    setQuery(next);
    setResult(null);
  }

  function chooseEstimate(value: number) {
    setEstimate(value);
    setResult(null);
  }

  function check() {
    if (keystrokes === 0) {
      setResult('none');
      return;
    }
    const stats = statsRef.current;
    const callsPerRender = Math.max(1, stats.callsPerRender);
    const measured = (stats.calls - stats.baseCalls) / keystrokes / callsPerRender;
    setResult(Math.round(measured * 100) / 100);
  }

  return (
    <div>
      <h2>The cost reader</h2>
      <p>
        The note list below is the fixture. Read where its cost comes from before you
        run it, then set how many renders one keystroke should cause and check your
        estimate against the live counter.
      </p>

      <section aria-label="Where the cost comes from">
        <h3>Read the cost sources</h3>
        <ol>
          {COST_SOURCES.map((source) => (
            <li key={source.id}>
              <h4>{source.title}</h4>
              <p>{source.detail}</p>
            </li>
          ))}
        </ol>
        <p>
          From that list the fixture should cause one render per keystroke: one piece of
          state changes, the filter runs once, and nothing sets more state afterwards.
        </p>
      </section>

      <section aria-label="Live counter">
        <h3>Estimate, then check</h3>
        <label>
          Filter notes
          <input
            type="search"
            value={query}
            onChange={(event) => handleQuery(event.currentTarget.value)}
          />
        </label>
        <fieldset>
          <legend>Your estimate: renders per keystroke</legend>
          {[1, 2, 3].map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="r11-estimate"
                checked={estimate === value}
                onChange={() => chooseEstimate(value)}
              />
              {value === 1 ? '1 render per keystroke' : `${value} renders per keystroke`}
            </label>
          ))}
        </fieldset>
        <p>{`Keystrokes delivered: ${keystrokes}`}</p>
        <button type="button" onClick={check}>
          Check against the counter
        </button>
        {result === null && (
          <p role="status">
            Set your estimate, type at least one character, then check it against the
            counter.
          </p>
        )}
        {result === 'none' && (
          <p role="status">Nothing to compare yet: type at least one character first.</p>
        )}
        {typeof result === 'number' && (
          <p role="status">
            {result === estimate
              ? `It matches: the counter measured ${result} ${result === 1 ? 'render' : 'renders'} per keystroke, the same as your estimate.`
              : `The counter measured ${result} ${result === 1 ? 'render' : 'renders'} per keystroke; your estimate was ${estimate}.`}
          </p>
        )}
        <NoteList query={query} stats={statsRef.current} />
      </section>
    </div>
  );
}
