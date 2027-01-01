// Lesson o04, Bad variant "saving inside useMemo": a side effect hides in
// a calculation, so it runs when React calculates and not when the person saves
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { useMemo, useRef, useState } from '@lab/react';

type Level = 'low' | 'high';

export function SaveInsideMemo() {
  const [draft, setDraft] = useState<Level>('low');
  const [level, setLevel] = useState<Level>('low');
  const [presses, setPresses] = useState(0);
  const written = useRef<Level[]>([]);

  // bad: writing to the log is a side effect. It runs on the first render,
  // before anyone pressed Save, and it is skipped when level is the same.
  useMemo(() => {
    written.current.push(level);
  }, [level]);

  return (
    <div>
      <h3>Ops Dashboard: a save inside useMemo</h3>
      <p>
        Before you press anything, compare the two numbers. Then press Save twice
        without changing the level.
      </p>
      <label>
        Alarm level{' '}
        <select value={draft} onChange={(event) => setDraft(event.currentTarget.value as Level)}>
          <option value="low">low</option>
          <option value="high">high</option>
        </select>
      </label>
      <p>
        <button
          type="button"
          onClick={() => {
            setLevel(draft);
            setPresses(presses + 1);
          }}
        >
          Save
        </button>
      </p>
      <p>{`Save pressed: ${presses}`}</p>
      <p>{`Saves written: ${written.current.length}`}</p>
    </div>
  );
}
