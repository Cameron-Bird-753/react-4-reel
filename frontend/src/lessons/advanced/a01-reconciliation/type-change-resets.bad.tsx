// Lesson a01, Bad variant "type change resets": the chart and the table are
// two different component types, and each one wraps the note, so switching the
// view unmounts one and mounts the other and the note starts empty
// (docs/architecture/lessons-m15-spec.md section a01). The learner sees the
// note disappear after one click. Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

type View = 'chart' | 'table';

type Widget = {
  id: string;
  name: string;
  value: number;
  unit: string;
};

const WIDGETS: Widget[] = [
  { id: 'requests', name: 'Requests', value: 128, unit: 'per minute' },
  { id: 'queue', name: 'Queue', value: 42, unit: 'jobs' },
  { id: 'faults', name: 'Faults', value: 4, unit: 'per hour' },
];

type ViewProps = {
  widget: Widget;
};

function ChartView({ widget }: ViewProps) {
  const [note, setNote] = useState('');

  return (
    <div>
      <p>{`${widget.name}: ${widget.value} ${widget.unit}`}</p>
      <p aria-hidden="true">
        {'#'.repeat(Math.max(1, Math.round(widget.value / 10)))}
      </p>
      <label>
        {`Note for ${widget.name}`}
        <input
          value={note}
          onChange={(event) => setNote(event.currentTarget.value)}
        />
      </label>
      <p>{note === '' ? 'No note yet.' : `Saved note: ${note}`}</p>
    </div>
  );
}

function TableView({ widget }: ViewProps) {
  const [note, setNote] = useState('');

  return (
    <div>
      <table>
        <caption>{`${widget.name}, table view`}</caption>
        <tbody>
          <tr>
            <th scope="row">Value</th>
            <td>{`${widget.value} ${widget.unit}`}</td>
          </tr>
        </tbody>
      </table>
      <label>
        {`Note for ${widget.name}`}
        <input
          value={note}
          onChange={(event) => setNote(event.currentTarget.value)}
        />
      </label>
      <p>{note === '' ? 'No note yet.' : `Saved note: ${note}`}</p>
    </div>
  );
}

type WidgetCardProps = {
  widget: Widget;
};

function WidgetCard({ widget }: WidgetCardProps) {
  const [view, setView] = useState<View>('chart');

  return (
    <li>
      <h4>{widget.name}</h4>
      <button
        type="button"
        onClick={() => setView(view === 'chart' ? 'table' : 'chart')}
      >
        {view === 'chart'
          ? `Show ${widget.name} as a table`
          : `Show ${widget.name} as a chart`}
      </button>
      {view === 'chart' ? (
        <ChartView widget={widget} />
      ) : (
        <TableView widget={widget} />
      )}
    </li>
  );
}

export function TypeChangeResets() {
  return (
    <div>
      <h3>Ops Dashboard: switching the view loses the note</h3>
      <p>
        Type a note in a widget, then switch it to the other view: the note is
        gone and the field says &quot;No note yet.&quot; again.
      </p>
      <ul aria-label="Widget grid">
        {WIDGETS.map((widget) => (
          <WidgetCard key={widget.id} widget={widget} />
        ))}
      </ul>
    </div>
  );
}
