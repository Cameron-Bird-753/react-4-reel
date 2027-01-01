// Lesson o03, Good variant: one callback needs no value from the
// render, the other lists the value it reads
// (docs/architecture/visuals-spec.md section 3). Typed TypeScript: typed props,
// no `any`.
import { memo, useCallback, useState } from '@lab/react';

type ActionProps = { label: string; onPress: () => void };

const Action = memo(function Action({ label, onPress }: ActionProps) {
  return (
    <button type="button" onClick={onPress}>
      {label}
    </button>
  );
});

export function HonestCallbacks() {
  const [alerts, setAlerts] = useState(0);
  const [filter, setFilter] = useState('');
  const [sent, setSent] = useState<string | null>(null);

  // The updater gets the newest value from React, so the function reads nothing
  // from this render and the empty list is true.
  const addAlert = useCallback(() => {
    setAlerts((current) => current + 1);
  }, []);

  // This one must read filter, so filter is in the list. It is a new function
  // after each key, and that is the price of being right.
  const sendFilter = useCallback(() => {
    setSent(filter);
  }, [filter]);

  return (
    <div>
      <h3>Ops Dashboard: callbacks that tell the truth</h3>
      <p>
        Press Add alert a few times, then type a filter and send it. Both do what
        the screen says.
      </p>
      <p>{`Alerts: ${alerts}`}</p>
      <Action label="Add alert" onPress={addAlert} />
      <p>
        <label>
          Filter{' '}
          <input value={filter} onChange={(event) => setFilter(event.currentTarget.value)} />
        </label>{' '}
        <Action label="Send filter" onPress={sendFilter} />
      </p>
      <p>{sent === null ? 'Nothing sent yet.' : `Sent: "${sent}"`}</p>
    </div>
  );
}
