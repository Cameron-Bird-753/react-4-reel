// Lesson a01, Good variant: the Ops Dashboard widget grid with identity kept
// (docs/architecture/lessons-m15-spec.md section a01; docs/architecture/
// lesson-spec.md sections 2 and 5). Each widget card is a module-level
// component at a stable position inside a keyed list, and its body stays one
// component type when the view switches, so React keeps the note in the same
// instance. Typed TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

type View = 'chart' | 'table';

type Widget = {
  id: string;
  name: string;
  value: number;
  unit: string;
};

const STARTING_WIDGETS: Widget[] = [
  { id: 'requests', name: 'Requests', value: 128, unit: 'per minute' },
  { id: 'queue', name: 'Queue', value: 42, unit: 'jobs' },
  { id: 'faults', name: 'Faults', value: 4, unit: 'per hour' },
];

type WidgetBodyProps = {
  widget: Widget;
  view: View;
};

// One component type for both views. Switching the view changes only the
// `view` prop, so React updates this same instance and the note survives.
function WidgetBody({ widget, view }: WidgetBodyProps) {
  const [note, setNote] = useState('');

  return (
    <div>
      {view === 'chart' ? (
        <div>
          <p>{`${widget.name}: ${widget.value} ${widget.unit}`}</p>
          <p aria-hidden="true">{'#'.repeat(Math.max(1, Math.round(widget.value / 10)))}</p>
        </div>
      ) : (
        <table>
          <caption>{`${widget.name}, table view`}</caption>
          <tbody>
            <tr>
              <th scope="row">Value</th>
              <td>{`${widget.value} ${widget.unit}`}</td>
            </tr>
          </tbody>
        </table>
      )}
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
  index: number;
  count: number;
  onMove: (id: string, direction: -1 | 1) => void;
};

function WidgetCard({ widget, index, count, onMove }: WidgetCardProps) {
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
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(widget.id, -1)}
      >
        {`Move ${widget.name} up`}
      </button>
      <button
        type="button"
        disabled={index === count - 1}
        onClick={() => onMove(widget.id, 1)}
      >
        {`Move ${widget.name} down`}
      </button>
      <WidgetBody widget={widget} view={view} />
    </li>
  );
}

export function WidgetSwap() {
  const [widgets, setWidgets] = useState<Widget[]>(STARTING_WIDGETS);

  function move(id: string, direction: -1 | 1) {
    setWidgets((current) => {
      const from = current.findIndex((widget) => widget.id === id);
      const to = from + direction;
      if (from === -1 || to < 0 || to >= current.length) {
        return current;
      }
      const next = current.slice();
      const [moved] = next.splice(from, 1);
      if (moved === undefined) {
        return current;
      }
      next.splice(to, 0, moved);
      return next;
    });
  }

  return (
    <div>
      <h3>Ops Dashboard: a widget grid that keeps its notes</h3>
      <p>
        Type a note in each widget, switch a widget between the chart and the
        table view, then move it up or down: the note stays with the same
        widget. In the DOM panel a view switch leaves the input in place; a
        move lists the same row as removed and then added.
      </p>
      <ul aria-label="Widget grid">
        {widgets.map((widget, index) => (
          <WidgetCard
            key={widget.id}
            widget={widget}
            index={index}
            count={widgets.length}
            onMove={move}
          />
        ))}
      </ul>
    </div>
  );
}
