// Lesson o02, Bad variant "always a new function": the handler depends
// on text that changes on every key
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

export function AlwaysANewFunction() {
  const [note, setNote] = useState('');
  const [log, setLog] = useState<string[]>([]);

  // bad for speed: the list is correct, because the handler reads note. But note
  // changes on every key, so useCallback returns a new function on every key.
  const onRefresh = useCallback(() => {
    setLog((current) => [...current, note]);
  }, [note]);

  return (
    <div>
      <h3>Ops Dashboard: a dependency that always changes</h3>
      <p>
        Type a note. Both halves of the pair are there, and still the toolbar
        renders on every key.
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
