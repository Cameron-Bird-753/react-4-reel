// Lesson o03, Bad variant "stuck at one": the callback reads a state
// value and its dependency list is empty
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

export function StuckAtOne() {
  const [alerts, setAlerts] = useState(0);
  const [filter, setFilter] = useState('');
  const [sent, setSent] = useState<string | null>(null);

  // bad: the function reads alerts, but the list is empty. React keeps the
  // function of the first render, and in that render alerts is 0.
  const addAlert = useCallback(() => {
    setAlerts(alerts + 1);
  }, []);

  // This one must read filter, so filter is in the list. It is a new function
  // after each key, and that is the price of being right.
  const sendFilter = useCallback(() => {
    setSent(filter);
  }, [filter]);

  return (
    <div>
      <h3>Ops Dashboard: a counter that sticks</h3>
      <p>
        Press Add alert three times and read the number.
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
