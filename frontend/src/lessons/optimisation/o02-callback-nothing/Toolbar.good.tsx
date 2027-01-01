// Lesson o02, Good variant: useCallback keeps the handler and memo
// on the child compares it: the two work as a pair
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { memo, useCallback, useRef, useState } from '@lab/react';

// memo compares onRefresh with the one from the last render.
const Toolbar = memo(function Toolbar({ onRefresh }: { onRefresh: () => void }) {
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
});

export function PairedToolbar() {
  const [note, setNote] = useState('');
  const [log, setLog] = useState<string[]>([]);

  // The updater form needs nothing from this render, so the list is empty and
  // honest: one function for the life of the component.
  const onRefresh = useCallback(() => {
    setLog((current) => [...current, 'refreshed']);
  }, []);

  return (
    <div>
      <h3>Ops Dashboard: a pair that works</h3>
      <p>
        Type a note. The toolbar keeps its render count, because its one prop is
        the same function each time and memo checks that.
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
