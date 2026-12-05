// Lesson a01, Bad variant "conditional position shift": a maintenance banner
// is added at the front of the same unkeyed list of widget cards. React matches
// unkeyed siblings by position, so every card after the banner moves one slot:
// the first widget is replaced by the banner and the notes appear under other
// widgets (docs/architecture/lessons-m15-spec.md section a01). Typed
// TypeScript: typed props, no `any`.
import { useState } from '@lab/react';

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

type WidgetCardProps = {
  widget: Widget;
};

function WidgetCard({ widget }: WidgetCardProps) {
  const [note, setNote] = useState('');

  return (
    <li>
      <h4>{widget.name}</h4>
      <p>{`${widget.value} ${widget.unit}`}</p>
      <label>
        {`Note for ${widget.name}`}
        <input
          value={note}
          onChange={(event) => setNote(event.currentTarget.value)}
        />
      </label>
      <p>{note === '' ? 'No note yet.' : `Saved note: ${note}`}</p>
    </li>
  );
}

function Banner() {
  return (
    <li role="status">
      <h4>Maintenance window</h4>
      <p>Charts update every five minutes until 02:00.</p>
    </li>
  );
}

export function ConditionalPositionShift() {
  const [showBanner, setShowBanner] = useState(false);

  // The bug: the banner joins the same list without any keys, so adding it
  // changes the position of every card and React matches each card with its
  // neighbour's instance.
  const cards = [
    ...(showBanner ? [<Banner />] : []),
    ...WIDGETS.map((widget) => <WidgetCard widget={widget} />),
  ];

  return (
    <div>
      <h3>Ops Dashboard: a banner that moves every widget</h3>
      <p>
        Type a note in a widget, then show the maintenance banner: the notes
        move to other widgets and the first widget&apos;s note is gone.
      </p>
      <button type="button" onClick={() => setShowBanner(!showBanner)}>
        {showBanner ? 'Hide banner' : 'Show banner'}
      </button>
      <ul aria-label="Widget grid">{cards}</ul>
    </div>
  );
}
