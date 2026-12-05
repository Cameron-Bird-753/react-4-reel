// Lesson a03, Bad variant "rules break the compiler": a card that writes to a
// prop and reads a ref during render (docs/architecture/lessons-m15-spec.md
// section a03; docs/architecture/lesson-spec.md section 5). React Compiler only
// caches a component whose render follows the Rules of React, so the panel
// explains why it would skip this one. The app has no compiler installed: the
// visible bug is the stale text that comes from reading the ref during render.
// Typed TypeScript: typed props, no `any`.
import { useEffect, useRef, useState } from '@lab/react';

type Widget = {
  id: string;
  name: string;
  value: number;
  unit: string;
  // Shared fixture state the card wrongly writes to during render.
  writesOnProp: number;
};

const WIDGETS: Widget[] = [
  { id: 'requests', name: 'Requests', value: 128, unit: 'per minute', writesOnProp: 0 },
  { id: 'queue', name: 'Queue', value: 42, unit: 'jobs', writesOnProp: 0 },
  { id: 'faults', name: 'Faults', value: 4, unit: 'per hour', writesOnProp: 0 },
];

type WidgetCardProps = {
  widget: Widget;
  filter: string;
};

function WidgetCard({ widget, filter }: WidgetCardProps) {
  // Rule break 1: this writes to a prop object during render. A render must
  // only read its inputs, never change them.
  widget.writesOnProp += 1;

  // Rule break 2: this reads a ref during render. The effect below updates the
  // ref after the commit, so the text it shows is always one commit behind the
  // filter input.
  const lastCommittedFilter = useRef('no filter');
  const shownFilter = lastCommittedFilter.current;

  useEffect(() => {
    lastCommittedFilter.current = filter === '' ? 'no filter' : filter;
  }, [filter]);

  return (
    <article aria-label={`${widget.name} card`}>
      <h4>{widget.name}</h4>
      <p>{`${widget.value} ${widget.unit}`}</p>
      <p>{`Card shows: ${shownFilter}`}</p>
      <p>{`Writes counted on the shared prop: ${widget.writesOnProp}`}</p>
    </article>
  );
}

export function RulesBreakCompiler() {
  const [filter, setFilter] = useState('');

  return (
    <div>
      <h3>Ops Dashboard: a component the compiler cannot trust</h3>
      <p>
        Type in the filter: the input shows the new text, but every card still
        shows the filter value from the previous render. The card reads a ref
        while it renders, and it also writes to a prop object.
      </p>
      <label>
        Filter widgets
        <input
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.currentTarget.value)}
        />
      </label>
      <div>
        {WIDGETS.map((widget) => (
          <WidgetCard key={widget.id} widget={widget} filter={filter} />
        ))}
      </div>
      <aside aria-label="Why the compiler skips this component">
        <h4>Why the compiler skips this component</h4>
        <p>
          React Compiler only caches a component whose render follows the Rules
          of React. This card writes to a prop
          (<code>widget.writesOnProp += 1</code>) and reads a ref
          (<code>lastCommittedFilter.current</code>) while rendering, so the
          compiler cannot prove the output depends only on props and state. Its
          ESLint rule would name this component, and the compiler would leave it
          uncompiled instead of caching a wrong result.
        </p>
        <p>
          Skipping is the safe choice, not a fix: the code still has to be made
          pure. This app does not have the compiler installed at all, so the
          stale text comes from the ref read itself: the ref holds what the last
          commit wrote, and the render after a keystroke runs before the effect
          updates it.
        </p>
      </aside>
    </div>
  );
}
