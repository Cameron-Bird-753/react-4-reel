// Lesson o02, Bad variant "nobody compares": useCallback keeps the
// handler, but the child is not memoised
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { useCallback, useRef, useState } from '@lab/react';

// bad: a plain component. It renders whenever its parent renders, whatever its
// props are, so nobody ever compares onRefresh.
function Toolbar({ onRefresh }: { onRefresh: () => void }) {
  const renders = useRef(0);
  renders.current += 1;

  return (
    <div>
      <button type="button" onClick={onRefresh}>
        Refresh
      </button>
      <p>{`Toolbar renders: ${renders.current}`}</p>
    </div>
  );
}

export function NobodyCompares() {
  const [note, setNote] = useState('');
  const [log, setLog] = useState<string[]>([]);

  // The updater form needs nothing from this render, so the list is empty and
  // honest: one function for the life of the component.
  const onRefresh = useCallback(() => {
    setLog((current) => [...current, 'refreshed']);
  }, []);

  return (
    <div>
      <h3>Ops Dashboard: useCallback on its own</h3>
      <p>
        Type a note. The handler is the same function each time, and still the
        toolbar renders on every key.
      </p>
      <label>
        Note{' '}
        <input value={note} onChange={(event) => setNote(event.currentTarget.value)} />
      </label>
      <Toolbar onRefresh={onRefresh} />
      <p>{`Refreshed ${log.length} times. Last note: ${log.at(-1) ?? 'none'}`}</p>
    </div>
  );
}
