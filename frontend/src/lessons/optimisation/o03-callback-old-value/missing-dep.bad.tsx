// Lesson o03, Bad variant "one value is missing": the callback lists one
// of the two values it reads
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

export function MissingDependency() {
  const [alerts, setAlerts] = useState(0);
  const [filter, setFilter] = useState('');
  const [sent, setSent] = useState<string | null>(null);

  // The updater gets the newest value from React, so the function reads nothing
  // from this render and the empty list is true.
  const addAlert = useCallback(() => {
    setAlerts((current) => current + 1);
  }, []);

  // bad: alerts is listed and filter is forgotten. The function is made again
  // only when alerts changes, so it sends the filter of that older render.
  const sendFilter = useCallback(() => {
    setSent(`${filter} (${alerts} alerts)`);
  }, [alerts]);

  return (
    <div>
      <h3>Ops Dashboard: the filter that is not sent</h3>
      <p>
        Type a filter and press Send filter. Compare the box with what was sent.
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
